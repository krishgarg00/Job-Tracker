import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  API_BASE_URL,
  analyzerApi,
  applicationsApi,
  resumesApi,
} from "../services/api";
import "../styles/analyzer.css";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024;

function getScoreTone(score) {
  const numeric = Number(score) || 0;
  if (numeric >= 80) return "good";
  if (numeric >= 60) return "medium";
  return "low";
}

function formatDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ResumeAnalyzerPage() {
  const [searchParams] = useSearchParams();
  const initialResumeId = searchParams.get("resumeId") || "";

  const [sourceMode, setSourceMode] = useState(
    initialResumeId ? "saved" : "upload"
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [savedResumes, setSavedResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(initialResumeId);
  const [applications, setApplications] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState("");

  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [configWarning, setConfigWarning] = useState("");

  const [activeResult, setActiveResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const fileInputRef = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    document.title = "JobVault - SkillSync Resume Analyser";
  }, []);

  const loadInitialData = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const [statusRes, resumesRes, appsRes, historyRes] =
        await Promise.allSettled([
          analyzerApi.getStatus(),
          resumesApi.getAll(),
          applicationsApi.getAll(),
          analyzerApi.getHistory(),
        ]);

      if (statusRes.status === "fulfilled") {
        const st = statusRes.value;
        const missing = [];
        if (!st.foundryAiConfigured) missing.push("Microsoft Foundry AI");
        if (!st.blobStorageConfigured) missing.push("Azure Blob Storage");
        if (!st.documentIntelligenceConfigured) {
          missing.push("Azure Document Intelligence");
        }
        if (missing.length > 0) {
          setConfigWarning(
            `Backend configuration needed in backend/.env for: ${missing.join(", ")}.`
          );
        }
      } else {
        const reason = statusRes.reason;
        if (reason?.status === 404) {
          setConfigWarning(
            `Analyzer API route was not found on ${API_BASE_URL}. Please restart your local backend server (or redeploy your hosted backend) so the new /api/analyzer routes are active.`
          );
        } else {
          setConfigWarning(
            `Unable to reach the analyzer backend at ${API_BASE_URL} (${reason?.message || "connection error"}).`
          );
        }
      }

      if (resumesRes.status === "fulfilled") {
        const list = Array.isArray(resumesRes.value.resumes)
          ? resumesRes.value.resumes
          : [];
        setSavedResumes(list);
        if (!initialResumeId && list.length > 0) {
          setSelectedResumeId((prev) => prev || list[0]._id);
        }
      }

      if (appsRes.status === "fulfilled") {
        setApplications(
          Array.isArray(appsRes.value.applications)
            ? appsRes.value.applications
            : []
        );
      }

      if (historyRes.status === "fulfilled") {
        setHistory(
          Array.isArray(historyRes.value.history)
            ? historyRes.value.history
            : []
        );
      }
    } finally {
      setHistoryLoading(false);
    }
  }, [initialResumeId]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const validateAndSetFile = (file) => {
    if (!file) return;
    setError("");

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please upload a PDF file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("PDF must be smaller than 4 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleApplicationPrefill = (appId) => {
    setSelectedAppId(appId);
    const app = applications.find((item) => item._id === appId);
    if (!app) return;

    const parts = [
      app.role && `Role: ${app.role}`,
      app.company && `Company: ${app.company}`,
      app.location && `Location: ${app.location}`,
      app.jobType && `Job Type: ${app.jobType}`,
      app.notes && `\nRequirements / Notes:\n${app.notes}`,
    ].filter(Boolean);

    if (parts.length > 0) {
      setJobDescription(parts.join("\n"));
    }
  };

  const scrollToResults = () => {
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleAnalyze = async () => {
    setError("");

    const trimmedJob = jobDescription.trim();
    if (!trimmedJob) {
      setError("Please enter the job description.");
      return;
    }

    if (sourceMode === "upload" && !selectedFile) {
      setError("Please upload your PDF resume first.");
      return;
    }

    if (sourceMode === "saved" && !selectedResumeId) {
      setError("Please select one of your saved JobVault resumes.");
      return;
    }

    setAnalyzing(true);
    try {
      let response;
      if (sourceMode === "upload") {
        const formData = new FormData();
        formData.append("resume", selectedFile);
        formData.append("jobDescription", trimmedJob);
        response = await analyzerApi.analyzeUpload(formData);
      } else {
        response = await analyzerApi.analyzeSaved({
          resumeId: selectedResumeId,
          jobDescription: trimmedJob,
        });
      }

      const resultPayload = {
        filename: response.filename,
        model: response.model,
        createdAt: response.historyItem?.createdAt || new Date().toISOString(),
        ...response.analysis,
      };

      setActiveResult(resultPayload);

      if (response.historyItem) {
        setHistory((prev) => [
          response.historyItem,
          ...prev.filter((item) => item._id !== response.historyItem._id),
        ]);
      }

      scrollToResults();
    } catch (err) {
      setError(err.message || "Resume analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleViewHistoryItem = (item) => {
    setError("");
    setActiveResult({
      filename: item.filename,
      model: item.model,
      createdAt: item.createdAt,
      atsScore: item.atsScore,
      jobMatch: item.jobMatch,
      skills: item.skills || [],
      missingSkills: item.missingSkills || [],
      strengths: item.strengths || [],
      weaknesses: item.weaknesses || [],
      improvements: item.improvements || [],
    });
    if (item.jobDescription) {
      setJobDescription(item.jobDescription);
    }
    scrollToResults();
  };

  const handleDeleteHistoryItem = async (id) => {
    try {
      await analyzerApi.deleteHistory(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete analysis history item.");
    }
  };

  return (
    <div className="resume-analyzer-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main className="analyzer-shell w-100">
        <header className="analyzer-hero">
          <div className="hero-badge">SKILLSYNC AI RESUME INTELLIGENCE</div>
          <h1>
            Understand how your resume <span>fits the role.</span>
          </h1>
          <p>
            Upload a PDF resume or pick one from your JobVault Resume Builder,
            paste a job description, and get AI-powered ATS scoring, skill gaps,
            and tailored recommendations.
          </p>
        </header>

        {configWarning && (
          <div className="analyzer-alert analyzer-alert-warning" role="status">
            <strong>Setup notice:</strong> {configWarning}
          </div>
        )}

        {error && (
          <div className="analyzer-alert analyzer-alert-error" role="alert">
            {error}
          </div>
        )}

        <section className="input-grid">
          <div className="input-card">
            <div className="card-top">
              <div className="step-number">01</div>
              <div>
                <h2>Choose your resume</h2>
                <p>Upload a PDF (up to 4 MB) or pick a saved JobVault resume</p>
              </div>
            </div>

            <div className="source-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === "upload"}
                className={`source-tab${sourceMode === "upload" ? " active" : ""}`}
                onClick={() => {
                  setSourceMode("upload");
                  setError("");
                }}
              >
                Upload PDF
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === "saved"}
                className={`source-tab${sourceMode === "saved" ? " active" : ""}`}
                onClick={() => {
                  setSourceMode("saved");
                  setError("");
                }}
              >
                Saved JobVault Resume ({savedResumes.length})
              </button>
            </div>

            {sourceMode === "upload" ? (
              <div
                className={`upload-area${selectedFile ? " file-selected" : ""}${
                  isDragging ? " dragging" : ""
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                {!selectedFile ? (
                  <>
                    <div className="upload-icon">↑</div>
                    <h3>Drop your resume here</h3>
                    <p>or browse from your computer</p>
                    <span className="file-type">PDF format only • Max 4 MB</span>
                    <span className="browse-button">Choose PDF</span>
                  </>
                ) : (
                  <>
                    <div className="selected-file-icon">✓</div>
                    <div className="selected-file-info">
                      <strong title={selectedFile.name}>
                        {selectedFile.name}
                      </strong>
                      <span>
                        PDF • {(selectedFile.size / (1024 * 1024)).toFixed(2)}{" "}
                        MB
                      </span>
                    </div>
                    <button
                      type="button"
                      className="change-file"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      Change file
                    </button>
                  </>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  hidden
                />
              </div>
            ) : (
              <div className="saved-resume-picker">
                {savedResumes.length === 0 ? (
                  <div className="saved-empty">
                    <p>You haven&apos;t created any resumes in JobVault yet.</p>
                    <Link to="/resume-builder" className="btn btn-dark btn-sm">
                      Build a Resume
                    </Link>
                  </div>
                ) : (
                  <>
                    <label
                      htmlFor="savedResumeSelect"
                      className="picker-label"
                    >
                      Select a resume from My Resumes
                    </label>
                    <select
                      id="savedResumeSelect"
                      className="form-select"
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                    >
                      {savedResumes.map((resume) => (
                        <option key={resume._id} value={resume._id}>
                          {resume.title || "My Resume"} (
                          {resume.personalInfo?.fullName || "Unnamed"})
                        </option>
                      ))}
                    </select>
                    <div className="saved-resume-note">
                      Your structured resume sections (summary, skills,
                      experience, education, projects) will be analyzed directly
                      by Microsoft Foundry AI.
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="input-card">
            <div className="card-top">
              <div className="step-number">02</div>
              <div>
                <h2>Job description</h2>
                <p>Paste the role you&apos;re targeting</p>
              </div>
            </div>

            {applications.length > 0 && (
              <div className="prefill-bar">
                <select
                  className="form-select form-select-sm"
                  value={selectedAppId}
                  onChange={(e) => handleApplicationPrefill(e.target.value)}
                  aria-label="Prefill from tracked application"
                >
                  <option value="">
                    Optional: Prefill from a tracked application...
                  </option>
                  {applications.map((app) => (
                    <option key={app._id} value={app._id}>
                      {app.role} — {app.company}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="job-editor">
              <textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description, required skills, and responsibilities here..."
              />
              <div className="editor-footer">
                <span>
                  Add the complete job description for better matching.
                </span>
                <span>Microsoft Foundry AI</span>
              </div>
            </div>
          </div>
        </section>

        <section className="analyze-action">
          <div className="ai-note">
            <span className="ai-check">✓</span>
            AI-powered analysis via SkillSync
          </div>

          <button
            type="button"
            className="analyze-button"
            disabled={analyzing}
            onClick={handleAnalyze}
          >
            {analyzing ? (
              <>
                <span className="button-spinner" />
                Analyzing...
              </>
            ) : (
              <>
                Analyze Resume <span>→</span>
              </>
            )}
          </button>

          <p>
            Uploaded PDFs are stored securely in Azure Blob Storage and analyzed
            against the job requirements.
          </p>
        </section>

        {analyzing && (
          <section className="loading-card" aria-live="polite">
            <div className="spinner" />
            <h3>Analyzing your resume</h3>
            <p>
              Extracting details and comparing your profile with the job
              description...
            </p>
          </section>
        )}

        {activeResult && !analyzing && (
          <section ref={resultsRef} className="results-section">
            <div className="results-header">
              <div className="hero-badge">ANALYSIS COMPLETE</div>
              <h2>Your resume analysis</h2>
              <p>
                Results for <strong>{activeResult.filename}</strong>
                {activeResult.createdAt
                  ? ` • ${formatDate(activeResult.createdAt)}`
                  : ""}
              </p>
            </div>

            <div className="score-grid">
              <div className="score-card">
                <span>ATS Compatibility</span>
                <div className="score-value-row">
                  <strong className={getScoreTone(activeResult.atsScore)}>
                    {activeResult.atsScore ?? 0}
                  </strong>
                  <small>/ 100</small>
                </div>
              </div>

              <div className="score-card">
                <span>Job Compatibility</span>
                <div className="score-value-row">
                  <strong className={getScoreTone(activeResult.jobMatch)}>
                    {activeResult.jobMatch ?? 0}
                  </strong>
                  <small>/ 100</small>
                </div>
              </div>
            </div>

            <div className="results-grid">
              <div className="result-card">
                <h3>Matched Skills</h3>
                <div className="tag-container">
                  {activeResult.skills?.length > 0 ? (
                    activeResult.skills.map((skill, idx) => (
                      <span key={`${skill}-${idx}`} className="tag">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="tag">None identified</span>
                  )}
                </div>
              </div>

              <div className="result-card">
                <h3>Missing Skills</h3>
                <div className="tag-container">
                  {activeResult.missingSkills?.length > 0 ? (
                    activeResult.missingSkills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="tag tag-missing"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="tag">None identified</span>
                  )}
                </div>
              </div>

              <div className="result-card">
                <h3>Strengths</h3>
                <ul>
                  {activeResult.strengths?.length > 0 ? (
                    activeResult.strengths.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))
                  ) : (
                    <li>None identified</li>
                  )}
                </ul>
              </div>

              <div className="result-card">
                <h3>Areas to Improve</h3>
                <ul>
                  {activeResult.weaknesses?.length > 0 ? (
                    activeResult.weaknesses.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))
                  ) : (
                    <li>None identified</li>
                  )}
                </ul>
              </div>

              <div className="result-card full-width">
                <h3>Recommended Actions</h3>
                <ul>
                  {activeResult.improvements?.length > 0 ? (
                    activeResult.improvements.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))
                  ) : (
                    <li>None identified</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="analysis-disclaimer">
              <strong>AI-generated analysis</strong>
              <p>
                SkillSync&apos;s scores and recommendations are generated using
                AI and should be used as guidance.
              </p>
            </div>
          </section>
        )}

        <section className="history-section">
          <div className="history-header">
            <div>
              <h2>Recent Analyses</h2>
              <p>Your saved SkillSync resume evaluations in JobVault</p>
            </div>
          </div>

          {historyLoading ? (
            <div className="history-empty">Loading recent analyses...</div>
          ) : history.length === 0 ? (
            <div className="history-empty">
              No resume analyses yet. Run your first analysis above to see
              results and history here.
            </div>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <article key={item._id} className="history-item">
                  <div className="history-meta">
                    <strong>{item.filename}</strong>
                    <span>
                      {item.sourceType === "saved_resume"
                        ? "Saved JobVault Resume"
                        : "Uploaded PDF"}
                      {item.createdAt ? ` • ${formatDate(item.createdAt)}` : ""}
                    </span>
                  </div>

                  <div className="history-scores">
                    <span
                      className={`score-pill ${getScoreTone(item.atsScore)}`}
                    >
                      ATS: {item.atsScore}%
                    </span>
                    <span
                      className={`score-pill ${getScoreTone(item.jobMatch)}`}
                    >
                      Match: {item.jobMatch}%
                    </span>
                  </div>

                  <div className="history-actions">
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={() => handleViewHistoryItem(item)}
                    >
                      View Report
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteHistoryItem(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
