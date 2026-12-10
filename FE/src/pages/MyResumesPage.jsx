import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { resumesApi } from "../services/api";
import "../styles/resumes.css";

export default function MyResumesPage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", isError: false });

  useEffect(() => {
    document.title = "JobVault - My Resumes";
  }, []);

  const loadResumes = useCallback(async () => {
    setLoading(true);
    setMessage({ text: "", isError: false });
    try {
      const result = await resumesApi.getAll();
      setResumes(Array.isArray(result.resumes) ? result.resumes : []);
    } catch (err) {
      setMessage({
        text: err.message || "Failed to load resumes.",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleCreateNew = () => {
    sessionStorage.removeItem("jobVaultResumeId");
    sessionStorage.removeItem("selectedResumeTemplate");
    navigate("/resume-input/new");
  };

  const handleEdit = (id) => {
    sessionStorage.setItem("jobVaultResumeId", id);
    navigate(`/resume-input/${id}`);
  };

  const handlePreview = (id, templateName) => {
    const selected = templateName || "Template1";
    sessionStorage.setItem("jobVaultResumeId", id);
    sessionStorage.setItem("selectedResumeTemplate", selected);
    navigate(`/resume-preview/${selected}/${id}`);
  };

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.title || "My Resume"}"? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await resumesApi.remove(resume._id);
      if (sessionStorage.getItem("jobVaultResumeId") === resume._id) {
        sessionStorage.removeItem("jobVaultResumeId");
      }
      await loadResumes();
      setMessage({ text: "Resume deleted successfully.", isError: false });
    } catch (err) {
      setMessage({
        text: err.message || "Failed to delete resume.",
        isError: true,
      });
    }
  };

  return (
    <div className="my-resumes-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main className="page-container w-100">
        <div className="page-heading">
          <div>
            <h1>My Resumes</h1>
            <p>Manage your saved resumes in one place.</p>
          </div>

          <button
            type="button"
            className="btn btn-dark"
            onClick={handleCreateNew}
          >
            + Create New Resume
          </button>
        </div>

        {message.text && (
          <div
            className={
              message.isError ? "error-message" : "alert alert-success"
            }
          >
            {message.text}
          </div>
        )}

        {loading && (
          <div className="loading-state">Loading your resumes...</div>
        )}

        {!loading && resumes.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h2>No resumes yet</h2>
            <p className="muted">Create your first resume to get started.</p>
            <button
              type="button"
              className="btn btn-dark mt-3"
              onClick={handleCreateNew}
            >
              Create Resume
            </button>
          </div>
        )}

        {!loading && resumes.length > 0 && (
          <div className="resume-grid">
            {resumes.map((resume) => {
              const name = resume.title || "My Resume";
              const template = resume.template || "Template1";
              const updatedAt = resume.updatedAt
                ? new Date(resume.updatedAt).toLocaleDateString()
                : "Not available";

              return (
                <article key={resume._id} className="resume-card">
                  <div className="resume-card-top">
                    <div className="resume-icon" aria-hidden="true">
                      📄
                    </div>
                    <span className="template-label">{template}</span>
                  </div>

                  <h2>{name}</h2>

                  <div className="muted">
                    {resume.personalInfo?.fullName || "No name added"}
                  </div>

                  <div className="resume-meta">Last updated: {updatedAt}</div>

                  <div className="resume-actions">
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={() => handleEdit(resume._id)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => handlePreview(resume._id, template)}
                    >
                      Preview
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() =>
                        navigate(`/resume-analyzer?resumeId=${resume._id}`)
                      }
                    >
                      Analyze
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => handleDelete(resume)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
