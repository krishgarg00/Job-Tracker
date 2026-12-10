import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Template1 from "../components/templates/Template1";
import Template2 from "../components/templates/Template2";
import Template3 from "../components/templates/Template3";
import Template4 from "../components/templates/Template4";
import { resumesApi } from "../services/api";
import { normalizeResumeData } from "../utils/formatters";
import "../styles/templates.css";

const TEMPLATE_MAP = {
  Template1: { Component: Template1, className: "tpl-1", title: "Template 1" },
  Template2: { Component: Template2, className: "tpl-2", title: "Template 2" },
  Template3: { Component: Template3, className: "tpl-3", title: "Template 3" },
  Template4: { Component: Template4, className: "tpl-4", title: "Template 4" },
};

function resolveTemplateKey(name) {
  if (!name) return "Template1";
  const match = Object.keys(TEMPLATE_MAP).find(
    (key) => key.toLowerCase() === name.toLowerCase()
  );
  return match || "Template1";
}

export default function ResumePreviewPage({ forcedTemplate }) {
  const { templateName, id: routeId } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeTemplateKey = resolveTemplateKey(
    forcedTemplate ||
      templateName ||
      sessionStorage.getItem("selectedResumeTemplate")
  );
  const templateEntry = TEMPLATE_MAP[activeTemplateKey];
  const TemplateComponent = templateEntry.Component;
  const resumeId = routeId || sessionStorage.getItem("jobVaultResumeId");

  useEffect(() => {
    document.title = `JobVault - Resume ${templateEntry.title}`;
  }, [templateEntry.title]);

  useEffect(() => {
    let active = true;

    const loadResume = async () => {
      if (!resumeId) {
        setError("Resume session missing. Please reopen My Resumes.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const result = await resumesApi.getById(resumeId);
        if (!active) return;
        if (!result.resume) {
          throw new Error("Could not load resume.");
        }
        sessionStorage.setItem("jobVaultResumeId", result.resume._id);
        setResume(normalizeResumeData(result.resume));
      } catch (err) {
        if (!active) return;
        setError(err.message || "Could not load resume.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadResume();
    return () => {
      active = false;
    };
  }, [resumeId]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main className={`resume-container ${templateEntry.className}`}>
        <div className="container">
          {loading && (
            <div className="text-center py-5 text-secondary">
              Loading resume preview...
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-danger" role="alert">
              {error}{" "}
              <Link to="/my-resumes" className="alert-link">
                Go to My Resumes
              </Link>
            </div>
          )}

          {!loading && !error && resume && (
            <>
              <TemplateComponent resume={resume} />

              <div className="action-buttons d-flex justify-content-end gap-2 flex-wrap">
                <Link
                  to={resumeId ? `/templates/${resumeId}` : "/templates"}
                  className="btn btn-outline-dark"
                >
                  Back
                </Link>

                <Link
                  to={resumeId ? `/resume-input/${resumeId}` : "/resume-input"}
                  className="btn btn-outline-dark"
                >
                  Edit Resume
                </Link>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-dark"
                >
                  Print / Save PDF
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
