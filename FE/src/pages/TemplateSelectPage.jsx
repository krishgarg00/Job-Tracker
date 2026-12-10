import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { resumesApi } from "../services/api";
import "../styles/resumes.css";

const TEMPLATES = [
  {
    id: "Template1",
    number: "01",
    type: "Clean & Professional",
    title: "Classic Professional",
    description:
      "A clean and straightforward resume layout focused on your experience, education and skills.",
    features: ["Clean Layout", "ATS Friendly", "Professional"],
    bestFor: "Students, freshers and corporate professionals.",
    previewType: "classic",
  },
  {
    id: "Template2",
    number: "02",
    type: "Modern & Bold",
    title: "Modern Sidebar",
    description:
      "A modern two-column layout that gives skills and contact information a distinct sidebar.",
    features: ["Two Columns", "Modern", "Distinctive"],
    bestFor: "Developers, designers and technology professionals.",
    previewType: "sidebar-two",
  },
  {
    id: "Template3",
    number: "03",
    type: "Minimal & Elegant",
    title: "Elegant Timeline",
    description:
      "A structured, minimal design that presents education and experience in an organized layout.",
    features: ["Minimal", "Organized", "Elegant"],
    bestFor: "Graduates, students and experienced applicants.",
    previewType: "timeline",
  },
  {
    id: "Template4",
    number: "04",
    type: "Executive & Premium",
    title: "Executive Profile",
    description:
      "A bold design with a dark sidebar and clear content sections for a polished professional profile.",
    features: ["Premium", "Structured", "Bold Design"],
    bestFor: "Professionals seeking a distinctive resume style.",
    previewType: "sidebar-four",
  },
];

function TemplatePreviewArtwork({ type }) {
  if (type === "classic") {
    return (
      <div className="preview-paper">
        <div className="preview-name">YOUR NAME</div>
        <div className="preview-line" />
        <div className="preview-small" />
        <div className="preview-line" />
        <div className="preview-small" />
        <div className="preview-small" />
        <div className="preview-line" />
        <div className="preview-small" />
        <div className="preview-small" />
        <div className="preview-line" />
      </div>
    );
  }

  if (type === "sidebar-two") {
    return (
      <div className="preview-paper preview-two">
        <div className="preview-sidebar" />
        <div className="preview-content">
          <div className="preview-name">YOUR NAME</div>
          <div className="preview-line" />
          <div className="preview-small" />
          <div className="preview-line" />
          <div className="preview-small" />
          <div className="preview-line" />
          <div className="preview-small" />
        </div>
      </div>
    );
  }

  if (type === "timeline") {
    return (
      <div className="preview-paper preview-three">
        <div className="preview-name">YOUR NAME</div>
        <div className="timeline">
          <div className="timeline-line" />
          <div className="timeline-line" />
          <div className="timeline-line" />
        </div>
      </div>
    );
  }

  return (
    <div className="preview-paper preview-four">
      <div className="preview-sidebar" />
      <div className="preview-content">
        <div className="preview-name">YOUR NAME</div>
        <div className="preview-line" />
        <div className="preview-small" />
        <div className="preview-line" />
        <div className="preview-small" />
        <div className="preview-line" />
      </div>
    </div>
  );
}

export default function TemplateSelectPage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [savingTemplate, setSavingTemplate] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "JobVault - Choose Resume Template";
  }, []);

  const handleSelectTemplate = async (templateName) => {
    setError("");
    const resumeId = routeId || sessionStorage.getItem("jobVaultResumeId");

    if (!resumeId) {
      navigate("/resume-input");
      return;
    }

    setSavingTemplate(templateName);
    try {
      await resumesApi.update(resumeId, { template: templateName });
      sessionStorage.setItem("jobVaultResumeId", resumeId);
      sessionStorage.setItem("selectedResumeTemplate", templateName);
      navigate(`/resume-preview/${templateName}/${resumeId}`);
    } catch (err) {
      setError(
        err.message || "Could not save your template choice. Check your backend."
      );
      setSavingTemplate("");
    }
  };

  return (
    <div className="template-select-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main>
        <section className="template-section">
          <div className="container">
            <div className="page-header">
              <div className="page-badge">RESUME BUILDER</div>
              <h1>Choose Your Perfect Resume</h1>
              <p>
                Select a professional template designed to highlight your
                skills, experience and career journey. Each template is crafted
                for a different professional style.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger mb-4" role="alert">
                {error}
              </div>
            )}

            <div className="row g-4">
              {TEMPLATES.map((tpl) => {
                const isSaving = savingTemplate === tpl.id;
                return (
                  <div key={tpl.id} className="col-12 col-lg-6">
                    <div className="template-card shadow-sm">
                      <div className="template-details">
                        <div className="template-top">
                          <div className="template-number">{tpl.number}</div>
                          <div className="template-type">{tpl.type}</div>
                        </div>
                        <h2>{tpl.title}</h2>
                        <p className="template-description">
                          {tpl.description}
                        </p>
                        <div className="template-features">
                          {tpl.features.map((feature) => (
                            <span key={feature} className="feature">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="template-preview">
                        <TemplatePreviewArtwork type={tpl.previewType} />
                      </div>

                      <div className="template-footer">
                        <div className="best-for">
                          <strong>Best for:</strong> {tpl.bestFor}
                        </div>
                        <button
                          type="button"
                          className="btn btn-dark use-template-btn"
                          disabled={Boolean(savingTemplate)}
                          onClick={() => handleSelectTemplate(tpl.id)}
                        >
                          {isSaving ? "Saving..." : "Use Template"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
