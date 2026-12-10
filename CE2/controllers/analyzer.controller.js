const Resume = require("../models/Resume");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const {
  getAnalyzerConfigStatus,
  uploadResumeToBlob,
  extractTextFromBuffer,
  formatSavedResumeText,
  analyzeResumeText,
} = require("../services/skillsync.service");

const getStatus = (req, res) => {
  return res.status(200).json({
    success: true,
    ...getAnalyzerConfigStatus(),
  });
};

const analyzeUploadedResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    const isPdf =
      req.file.mimetype === "application/pdf" ||
      (req.file.originalname || "").toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return res.status(400).json({
        success: false,
        message: "Only PDF resumes are supported.",
      });
    }

    const jobDescription = (req.body.jobDescription || "").trim();
    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Please provide a job description.",
      });
    }

    const blobName = await uploadResumeToBlob(req.file);
    const resumeText = await extractTextFromBuffer(req.file.buffer);
    const { model, analysis } = await analyzeResumeText(
      resumeText,
      jobDescription
    );

    const savedRecord = await ResumeAnalysis.create({
      user: req.userId,
      sourceType: "upload",
      filename: req.file.originalname,
      blobName,
      jobDescription,
      model,
      ...analysis,
    });

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully",
      filename: req.file.originalname,
      blobName,
      model,
      analysis,
      historyItem: savedRecord,
    });
  } catch (error) {
    console.error("SkillSync upload analysis error:", error);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Resume analysis failed",
      error: error.message,
    });
  }
};

const analyzeSavedResume = async (req, res) => {
  try {
    const { resumeId, jobDescription: rawJobDescription } = req.body;
    const jobDescription = (rawJobDescription || "").trim();

    if (!resumeId) {
      return res.status(400).json({
        success: false,
        message: "Please select a saved resume.",
      });
    }

    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Please provide a job description.",
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Saved resume not found.",
      });
    }

    const resumeText = formatSavedResumeText(resume);
    const { model, analysis } = await analyzeResumeText(
      resumeText,
      jobDescription
    );

    const filename = resume.title || "My Resume";
    const savedRecord = await ResumeAnalysis.create({
      user: req.userId,
      sourceType: "saved_resume",
      resumeId: resume._id,
      filename,
      jobDescription,
      model,
      ...analysis,
    });

    return res.status(200).json({
      success: true,
      message: "Saved resume analyzed successfully",
      filename,
      model,
      analysis,
      historyItem: savedRecord,
    });
  } catch (error) {
    const status =
      error.status || (error.name === "CastError" ? 400 : 500);
    console.error("SkillSync saved resume analysis error:", error);
    return res.status(status).json({
      success: false,
      message: error.message || "Resume analysis failed",
      error: error.message,
    });
  }
};

const getAnalysisHistory = async (req, res) => {
  try {
    const history = await ResumeAnalysis.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load analysis history",
      error: error.message,
    });
  }
};

const deleteAnalysisHistory = async (req, res) => {
  try {
    const deleted = await ResumeAnalysis.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Analysis record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Analysis record deleted",
    });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    return res.status(status).json({
      success: false,
      message: "Failed to delete analysis record",
      error: error.message,
    });
  }
};

module.exports = {
  getStatus,
  analyzeUploadedResume,
  analyzeSavedResume,
  getAnalysisHistory,
  deleteAnalysisHistory,
};
