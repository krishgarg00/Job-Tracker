const { BlobServiceClient } = require("@azure/storage-blob");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");
const OpenAI = require("openai");

function createHttpError(message, status = 500) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function getEnv(name) {
  return (process.env[name] || "").trim();
}

function requireEnvVars(names, serviceLabel) {
  const missing = names.filter((name) => !getEnv(name));
  if (missing.length > 0) {
    throw createHttpError(
      `${serviceLabel} is not configured. Missing environment variable(s): ${missing.join(", ")}.`,
      503
    );
  }
}

function getContainerClient() {
  requireEnvVars(["AZURE_STORAGE_CONNECTION_STRING"], "Azure Blob Storage");
  const blobServiceClient = BlobServiceClient.fromConnectionString(
    getEnv("AZURE_STORAGE_CONNECTION_STRING")
  );
  return blobServiceClient.getContainerClient(
    getEnv("AZURE_STORAGE_CONTAINER_NAME") || "resumes"
  );
}

function getDocumentClient() {
  requireEnvVars(
    ["AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT", "AZURE_DOCUMENT_INTELLIGENCE_KEY"],
    "Azure Document Intelligence"
  );
  return new DocumentAnalysisClient(
    getEnv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT"),
    new AzureKeyCredential(getEnv("AZURE_DOCUMENT_INTELLIGENCE_KEY"))
  );
}

function getFoundryClient() {
  requireEnvVars(
    ["AZURE_FOUNDRY_API_KEY", "AZURE_FOUNDRY_ENDPOINT"],
    "Microsoft Foundry AI"
  );
  const endpoint = getEnv("AZURE_FOUNDRY_ENDPOINT").replace(/\/+$/, "");
  return new OpenAI({
    apiKey: getEnv("AZURE_FOUNDRY_API_KEY"),
    baseURL: `${endpoint}/openai/v1`,
  });
}

function getAnalyzerConfigStatus() {
  return {
    blobStorageConfigured: Boolean(getEnv("AZURE_STORAGE_CONNECTION_STRING")),
    documentIntelligenceConfigured: Boolean(
      getEnv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT") &&
        getEnv("AZURE_DOCUMENT_INTELLIGENCE_KEY")
    ),
    foundryAiConfigured: Boolean(
      getEnv("AZURE_FOUNDRY_API_KEY") && getEnv("AZURE_FOUNDRY_ENDPOINT")
    ),
    model: getEnv("AZURE_FOUNDRY_MODEL") || "gpt-4.1-mini",
  };
}

async function uploadResumeToBlob(file) {
  const containerClient = getContainerClient();
  const safeName = (file.originalname || "resume.pdf").replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );
  const blobName = `${Date.now()}-${safeName}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  const uploadOptions = {
    blobHTTPHeaders: {
      blobContentType: file.mimetype || "application/pdf",
    },
  };

  try {
    await blockBlobClient.uploadData(file.buffer, uploadOptions);
  } catch (error) {
    if (error.statusCode === 404 || error.code === "ContainerNotFound") {
      await containerClient.createIfNotExists();
      await blockBlobClient.uploadData(file.buffer, uploadOptions);
    } else {
      throw error;
    }
  }

  return blobName;
}

async function extractTextFromBuffer(buffer) {
  const documentClient = getDocumentClient();
  const poller = await documentClient.beginAnalyzeDocument(
    "prebuilt-read",
    buffer
  );
  const result = await poller.pollUntilDone();

  let extractedText = "";
  if (result.pages) {
    for (const page of result.pages) {
      if (page.lines) {
        for (const line of page.lines) {
          extractedText += `${line.content}\n`;
        }
      }
    }
  }

  const trimmed = extractedText.trim();
  if (!trimmed) {
    throw createHttpError(
      "Could not extract readable text from the uploaded PDF.",
      400
    );
  }

  return trimmed;
}

function formatEntryList(items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  return items
    .map((item) => {
      if (typeof item === "string") return `- ${item}`;
      if (item && typeof item === "object") {
        return `- ${Object.entries(item)
          .filter(([, val]) => val !== undefined && val !== null && val !== "")
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`)
          .join(" | ")}`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n");
}

function formatSavedResumeText(resume) {
  const info = resume.personalInfo || {};
  const sections = [];

  if (resume.title) {
    sections.push(`RESUME TITLE: ${resume.title}`);
  }

  const contactParts = [
    info.fullName && `Name: ${info.fullName}`,
    info.email && `Email: ${info.email}`,
    info.phone && `Phone: ${info.phone}`,
    info.location && `Location: ${info.location}`,
    info.linkedin && `LinkedIn: ${info.linkedin}`,
    info.github && `GitHub: ${info.github}`,
  ].filter(Boolean);

  if (contactParts.length > 0) {
    sections.push(`PERSONAL INFO:\n${contactParts.join("\n")}`);
  }

  if (info.summary) {
    sections.push(`PROFESSIONAL SUMMARY:\n${info.summary}`);
  }

  if (Array.isArray(resume.skills) && resume.skills.length > 0) {
    sections.push(`SKILLS:\n${resume.skills.join(", ")}`);
  }

  const experienceText = formatEntryList(resume.experience);
  if (experienceText) {
    sections.push(`EXPERIENCE:\n${experienceText}`);
  }

  const educationText = formatEntryList(resume.education);
  if (educationText) {
    sections.push(`EDUCATION:\n${educationText}`);
  }

  const projectsText = formatEntryList(resume.projects);
  if (projectsText) {
    sections.push(`PROJECTS:\n${projectsText}`);
  }

  const combined = sections.join("\n\n").trim();
  if (!combined) {
    throw createHttpError(
      "The selected resume has no content yet. Please fill in your resume details first.",
      400
    );
  }

  return combined;
}

function clampScore(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean);
}

async function analyzeResumeText(resumeText, jobDescription) {
  const openai = getFoundryClient();
  const model = getEnv("AZURE_FOUNDRY_MODEL") || "gpt-4.1-mini";

  const prompt = `
You are an AI resume analyzer.

Analyze the following resume against the provided job description.

Return ONLY valid JSON.

The JSON must have exactly these fields:

{
    "atsScore": number,
    "jobMatch": number,
    "skills": [],
    "missingSkills": [],
    "strengths": [],
    "weaknesses": [],
    "improvements": []
}

Rules:

- atsScore must be between 0 and 100.
- jobMatch must be between 0 and 100.
- skills should contain relevant skills found in the resume.
- missingSkills should contain important skills required by the job but missing from the resume.
- strengths should contain specific strengths based on the resume.
- weaknesses should contain genuine gaps or limitations relative to the job.
- improvements should contain practical suggestions.
- Do not invent experience that is not present in the resume.

RESUME:

${resumeText}

JOB DESCRIPTION:

${jobDescription}
`;

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "You are a professional AI resume analyzer. Always return valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.2,
    response_format: {
      type: "json_object",
    },
  });

  const rawContent = completion?.choices?.[0]?.message?.content;
  if (!rawContent) {
    throw createHttpError("AI service returned an empty response.", 502);
  }

  const cleanedJson = rawContent
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  const parsed = JSON.parse(cleanedJson);

  return {
    model,
    analysis: {
      atsScore: clampScore(parsed.atsScore),
      jobMatch: clampScore(parsed.jobMatch),
      skills: toStringArray(parsed.skills),
      missingSkills: toStringArray(parsed.missingSkills),
      strengths: toStringArray(parsed.strengths),
      weaknesses: toStringArray(parsed.weaknesses),
      improvements: toStringArray(parsed.improvements),
    },
  };
}

module.exports = {
  getAnalyzerConfigStatus,
  uploadResumeToBlob,
  extractTextFromBuffer,
  formatSavedResumeText,
  analyzeResumeText,
};
