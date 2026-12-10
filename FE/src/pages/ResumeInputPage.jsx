import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { resumesApi } from "../services/api";
import { normalizeResumeData } from "../utils/formatters";
import "../styles/resumes.css";

const EMPTY_EDUCATION = { college: "", degree: "", graduationYear: "" };
const EMPTY_EXPERIENCE = { company: "", jobRole: "", duration: "" };
const EMPTY_PROJECT = { name: "", details: "" };

const EMPTY_FORM = {
  title: "My Resume",
  template: "Template1",
  fullName: "",
  email: "",
  linkedin: "",
  phones: [""],
  education: [{ ...EMPTY_EDUCATION }],
  experience: [{ ...EMPTY_EXPERIENCE }],
  skills: [""],
  projects: [{ ...EMPTY_PROJECT }],
};

export default function ResumeInputPage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [resumeId, setResumeId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "JobVault - Resume Information";
  }, []);

  useEffect(() => {
    let active = true;

    const loadResume = async () => {
      setLoading(true);
      setError("");

      if (routeId === "new") {
        sessionStorage.removeItem("jobVaultResumeId");
        sessionStorage.removeItem("selectedResumeTemplate");
        setResumeId(null);
        setForm(EMPTY_FORM);
        setLoading(false);
        return;
      }

      try {
        const targetId = routeId || sessionStorage.getItem("jobVaultResumeId");
        let resume = null;

        if (targetId) {
          try {
            const res = await resumesApi.getById(targetId);
            resume = res.resume;
          } catch {
            // Fall back to user's resume list if stored ID no longer exists
          }
        }

        if (!resume && !routeId) {
          const allRes = await resumesApi.getAll();
          const list = Array.isArray(allRes.resumes) ? allRes.resumes : [];
          resume = list[0] || null;
        }

        if (!active) return;

        if (resume) {
          const normalized = normalizeResumeData(resume);
          sessionStorage.setItem("jobVaultResumeId", resume._id);
          sessionStorage.setItem(
            "selectedResumeTemplate",
            normalized.template || "Template1"
          );
          setResumeId(resume._id);
          setForm({
            title: normalized.title || "My Resume",
            template: normalized.template || "Template1",
            fullName: normalized.fullName,
            email: normalized.email,
            linkedin: normalized.linkedin,
            phones: normalized.phones.length ? normalized.phones : [""],
            education: normalized.education.length
              ? normalized.education.map((item) => ({
                  college: item.college || "",
                  degree: item.degree || "",
                  graduationYear: item.graduationYear || "",
                }))
              : [{ ...EMPTY_EDUCATION }],
            experience: normalized.experience.length
              ? normalized.experience.map((item) => ({
                  company: item.company || "",
                  jobRole: item.jobRole || "",
                  duration: item.duration || "",
                }))
              : [{ ...EMPTY_EXPERIENCE }],
            skills: normalized.skills.length ? normalized.skills : [""],
            projects: normalized.projects.length
              ? normalized.projects.map((item) => ({
                  name: item.name || "",
                  details: item.details || item.description || "",
                }))
              : [{ ...EMPTY_PROJECT }],
          });
        } else {
          sessionStorage.removeItem("jobVaultResumeId");
          sessionStorage.removeItem("selectedResumeTemplate");
          setResumeId(null);
          setForm(EMPTY_FORM);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err.message ||
            "Could not load your resumes from the backend. Please check your connection and try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadResume();
    return () => {
      active = false;
    };
  }, [routeId]);

  const updateListItem = (field, index, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, idx) => (idx === index ? value : item)),
    }));
  };

  const updateObjectListItem = (field, index, key, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addListItem = (field, templateItem) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], templateItem],
    }));
  };

  const removeListItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const phones = form.phones.map((p) => p.trim()).filter(Boolean);
    const education = form.education
      .map((item) => ({
        college: item.college.trim(),
        degree: item.degree.trim(),
        graduationYear: item.graduationYear.trim(),
      }))
      .filter((item) => item.college || item.degree || item.graduationYear);

    const experience = form.experience
      .map((item) => ({
        company: item.company.trim(),
        jobRole: item.jobRole.trim(),
        duration: item.duration.trim(),
      }))
      .filter((item) => item.company || item.jobRole || item.duration);

    const skills = form.skills.map((s) => s.trim()).filter(Boolean);
    const projects = form.projects
      .map((item) => ({
        name: item.name.trim(),
        details: item.details.trim(),
      }))
      .filter((item) => item.name || item.details);

    const template =
      sessionStorage.getItem("selectedResumeTemplate") ||
      form.template ||
      "Template1";

    const payload = {
      title: form.title.trim() || "My Resume",
      template,
      personalInfo: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: phones.join(", "),
        linkedin: form.linkedin.trim(),
      },
      education,
      experience,
      skills,
      projects,
    };

    try {
      const result = resumeId
        ? await resumesApi.update(resumeId, payload)
        : await resumesApi.create(payload);

      const savedId = result.resume?._id || resumeId;
      if (savedId) {
        sessionStorage.setItem("jobVaultResumeId", savedId);
      }
      sessionStorage.setItem("selectedResumeTemplate", template);

      navigate(savedId ? `/templates/${savedId}` : "/templates");
    } catch (err) {
      setError(
        err.message ||
          "Could not save your resume to the backend. Please check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main className="resume-input-page">
        <div className="container">
          <div className="mb-4">
            <h1 className="page-title">Resume Information</h1>
            <p className="page-subtitle">
              Enter your information to create your professional resume.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger mb-4" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="card resume-form-card shadow-sm text-center py-5 text-secondary">
              Loading resume form...
            </div>
          ) : (
            <div className="card resume-form-card shadow-sm">
              <form onSubmit={handleSubmit}>
                <div>
                  <h2 className="section-title">Personal Information</h2>

                  <div className="mb-3">
                    <label htmlFor="resumeTitle" className="form-label">
                      Resume Title
                    </label>
                    <input
                      type="text"
                      id="resumeTitle"
                      className="form-control"
                      placeholder="e.g. MERN Stack Developer Resume"
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-12">
                      <label htmlFor="fullName" className="form-label">
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        className="form-control"
                        placeholder="Enter your full name"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            fullName: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="email" className="form-label">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="form-control"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Phone Numbers</label>
                      {form.phones.map((phone, idx) => (
                        <div key={idx} className="input-group mb-2">
                          <input
                            type="tel"
                            className="form-control"
                            placeholder="Enter phone number"
                            value={phone}
                            onChange={(e) =>
                              updateListItem("phones", idx, e.target.value)
                            }
                            required
                          />
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => removeListItem("phones", idx)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="btn btn-outline-dark btn-sm mt-2"
                        onClick={() => addListItem("phones", "")}
                      >
                        + Add Phone
                      </button>
                    </div>

                    <div className="col-12">
                      <label htmlFor="linkedin" className="form-label">
                        LinkedIn
                      </label>
                      <input
                        type="url"
                        id="linkedin"
                        className="form-control"
                        placeholder="https://linkedin.com/in/your-profile"
                        value={form.linkedin}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            linkedin: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <hr className="section-divider" />

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="section-title mb-0">Education</h2>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() =>
                        addListItem("education", { ...EMPTY_EDUCATION })
                      }
                    >
                      + Add Education
                    </button>
                  </div>

                  {form.education.map((item, idx) => (
                    <div key={idx} className="entry-card">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label">
                            College / University
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter college or university"
                            value={item.college}
                            onChange={(e) =>
                              updateObjectListItem(
                                "education",
                                idx,
                                "college",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Degree</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. B.Tech Computer Science"
                            value={item.degree}
                            onChange={(e) =>
                              updateObjectListItem(
                                "education",
                                idx,
                                "degree",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Graduation Year</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. 2027"
                            value={item.graduationYear}
                            onChange={(e) =>
                              updateObjectListItem(
                                "education",
                                idx,
                                "graduationYear",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm mt-3"
                        onClick={() => removeListItem("education", idx)}
                      >
                        Remove Education
                      </button>
                    </div>
                  ))}
                </div>

                <hr className="section-divider" />

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="section-title mb-0">Experience</h2>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() =>
                        addListItem("experience", { ...EMPTY_EXPERIENCE })
                      }
                    >
                      + Add Experience
                    </button>
                  </div>

                  {form.experience.map((item, idx) => (
                    <div key={idx} className="entry-card">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label">Company</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter company name"
                            value={item.company}
                            onChange={(e) =>
                              updateObjectListItem(
                                "experience",
                                idx,
                                "company",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Job Role</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Software Developer"
                            value={item.jobRole}
                            onChange={(e) =>
                              updateObjectListItem(
                                "experience",
                                idx,
                                "jobRole",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Duration</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Jan 2025 - Present"
                            value={item.duration}
                            onChange={(e) =>
                              updateObjectListItem(
                                "experience",
                                idx,
                                "duration",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm mt-3"
                        onClick={() => removeListItem("experience", idx)}
                      >
                        Remove Experience
                      </button>
                    </div>
                  ))}
                </div>

                <hr className="section-divider" />

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="section-title mb-0">Skills</h2>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => addListItem("skills", "")}
                    >
                      + Add Skill
                    </button>
                  </div>

                  {form.skills.map((skill, idx) => (
                    <div key={idx} className="input-group mb-2">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. JavaScript"
                        value={skill}
                        onChange={(e) =>
                          updateListItem("skills", idx, e.target.value)
                        }
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => removeListItem("skills", idx)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <hr className="section-divider" />

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="section-title mb-0">Projects</h2>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() =>
                        addListItem("projects", { ...EMPTY_PROJECT })
                      }
                    >
                      + Add Project
                    </button>
                  </div>

                  {form.projects.map((item, idx) => (
                    <div key={idx} className="entry-card">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label">Project Name</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter project name"
                            value={item.name}
                            onChange={(e) =>
                              updateObjectListItem(
                                "projects",
                                idx,
                                "name",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="col-12">
                          <label className="form-label">Project Details</label>
                          <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Describe your project"
                            value={item.details}
                            onChange={(e) =>
                              updateObjectListItem(
                                "projects",
                                idx,
                                "details",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm mt-3"
                        onClick={() => removeListItem("projects", idx)}
                      >
                        Remove Project
                      </button>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <button
                    type="submit"
                    className="btn btn-dark"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save & Choose Template"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
