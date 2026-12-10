import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ApplicationModal from "../components/ApplicationModal";
import { applicationsApi } from "../services/api";
import { getStatusClass, normalizeApplication } from "../utils/formatters";
import "../styles/applications.css";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);

  useEffect(() => {
    document.title = "JobVault - Applications";
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await applicationsApi.getAll();
      setApplications((result.applications || []).map(normalizeApplication));
    } catch (err) {
      setError(err.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const query = searchText.toLowerCase().trim();
    return applications.filter((app) => {
      const matchesSearch =
        app.company.toLowerCase().includes(query) ||
        app.position.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchText, statusFilter]);

  const openCreateModal = () => {
    setEditingApp(null);
    setModalOpen(true);
  };

  const openEditModal = async (id) => {
    try {
      const result = await applicationsApi.getById(id);
      setEditingApp(normalizeApplication(result.application));
      setModalOpen(true);
    } catch (err) {
      setError(err.message || "Unable to load application.");
    }
  };

  const handleSave = async (payload) => {
    if (editingApp?.id) {
      await applicationsApi.update(editingApp.id, payload);
    } else {
      await applicationsApi.create(payload);
    }
    setModalOpen(false);
    setEditingApp(null);
    await fetchApplications();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }
    try {
      await applicationsApi.remove(id);
      await fetchApplications();
    } catch (err) {
      setError(err.message || "Unable to delete application.");
    }
  };

  return (
    <div className="applications-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main>
        <section className="page-header">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-7">
                <h1>My Applications</h1>
                <p className="fs-5 mb-0">
                  Track and manage all your job applications in one place.
                </p>
              </div>
              <div className="col-lg-5 text-lg-end mt-4 mt-lg-0">
                <button
                  type="button"
                  className="btn btn-dark px-4 py-2"
                  onClick={openCreateModal}
                >
                  + Add Application
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-4">
          <div className="container">
            <div className="card application-card shadow-sm p-4">
              <div className="row g-3 align-items-center">
                <div className="col-lg-5">
                  <input
                    type="text"
                    className="form-control search-box"
                    placeholder="Search company or position"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>

                <div className="col-lg-3">
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Offer">Offer</option>
                  </select>
                </div>

                <div className="col-lg-4 text-lg-end">
                  <span className="text-secondary">
                    Total Applications:{" "}
                    <strong>{filteredApplications.length}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-5">
          <div className="container">
            {error && (
              <div className="alert alert-danger mb-4" role="alert">
                {error}
              </div>
            )}

            {loading ? (
              <div className="text-center py-5 text-secondary">
                Loading applications...
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-5">
                <h4 className="fw-bold">No Applications Found</h4>
                <p className="text-secondary">
                  Start tracking your job search by adding your first
                  application.
                </p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={openCreateModal}
                >
                  Add Application
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {filteredApplications.map((application) => (
                  <div key={application.id} className="col-12 col-md-6 col-lg-4">
                    <div className="card job-card shadow-sm h-100 p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h5 className="fw-bold mb-1">
                            {application.company}
                          </h5>
                          <p className="text-secondary mb-0">
                            {application.position}
                          </p>
                        </div>
                        <span
                          className={`status-badge ${getStatusClass(
                            application.status
                          )}`}
                        >
                          {application.status}
                        </span>
                      </div>

                      <div className="mb-3">
                        <p className="mb-2">
                          <strong>Location:</strong>{" "}
                          {application.location || "Not specified"}
                        </p>
                        <p className="mb-2">
                          <strong>Date:</strong>{" "}
                          {application.date || "Not specified"}
                        </p>
                      </div>

                      <p className="text-secondary mb-3">
                        {application.notes || "No notes added"}
                      </p>

                      <div className="mt-auto">
                        <div className="d-flex gap-2 flex-wrap">
                          {application.jobLink && (
                            <a
                              href={application.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-dark btn-sm"
                            >
                              View Job
                            </a>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            onClick={() => openEditModal(application.id)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            onClick={() => handleDelete(application.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <ApplicationModal
        isOpen={modalOpen}
        initialData={editingApp}
        onClose={() => {
          setModalOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSave}
      />

      <Footer />
    </div>
  );
}
