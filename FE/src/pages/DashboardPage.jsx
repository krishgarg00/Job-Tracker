import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StatusPieChart from "../components/StatusPieChart";
import { useAuth } from "../context/AuthContext";
import { applicationsApi } from "../services/api";
import {
  formatDisplayDate,
  getStatusClass,
  normalizeApplication,
} from "../utils/formatters";
import "../styles/dashboard.css";

function getInsightMessage(counts) {
  if (counts.Offer > 0) {
    return `Great! You already have ${counts.Offer} offer${counts.Offer > 1 ? "s" : ""}. Keep up the momentum.`;
  }
  if (counts.Interview > 0) {
    return `You have ${counts.Interview} application${counts.Interview > 1 ? "s" : ""} in the interview stage. Focus on your preparation.`;
  }
  if (counts.Applied > 0) {
    return `You have ${counts.Applied} active application${counts.Applied > 1 ? "s" : ""}. Keep applying to increase your chances.`;
  }
  if (counts.Rejected > 0) {
    return "Keep applying and tracking your progress. Every application is a learning opportunity.";
  }
  return "Keep applying and track your progress here.";
}

export default function DashboardPage() {
  const { user, showWelcome, clearWelcome } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastVisible, setToastVisible] = useState(showWelcome);

  useEffect(() => {
    document.title = "JobVault - Dashboard";
  }, []);

  useEffect(() => {
    if (!showWelcome) return;
    setToastVisible(true);
    clearWelcome();
    const timer = setTimeout(() => setToastVisible(false), 4500);
    return () => clearTimeout(timer);
  }, [showWelcome, clearWelcome]);

  useEffect(() => {
    let active = true;
    const fetchApps = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await applicationsApi.getAll();
        if (!active) return;
        setApplications((result.applications || []).map(normalizeApplication));
      } catch (err) {
        if (!active) return;
        setError(
          err.message ||
            "Unable to load your applications. Please check that the backend is running and refresh the page."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchApps();
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const next = { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
    applications.forEach((app) => {
      if (Object.prototype.hasOwnProperty.call(next, app.status)) {
        next[app.status] += 1;
      } else if (app.status === "Selected") {
        next.Offer += 1;
      }
    });
    return next;
  }, [applications]);

  const totalBreakdown =
    counts.Applied + counts.Interview + counts.Offer + counts.Rejected;

  const recentApplications = useMemo(() => {
    return [...applications]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || a.applicationDate || 0).getTime();
        const dateB = new Date(b.createdAt || b.applicationDate || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 4);
  }, [applications]);

  const progressWidth = (count) =>
    totalBreakdown ? `${(count / totalBreakdown) * 100}%` : "0%";

  return (
    <div className="dashboard-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main>
        <section className="hero">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-8">
                <h1>Greetings, {user?.name || "User"}</h1>
                <p className="fs-5 mt-3">
                  Keep track of your job applications and stay organized
                  throughout your job search.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
                <Link to="/applications" className="btn btn-dark px-4 py-2">
                  Add Application
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-5">
          <div className="container">
            <div className="row g-4">
              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card stat-card shadow-sm p-4">
                  <div className="stat-number">{applications.length}</div>
                  <div className="stat-label">Total Applications</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card stat-card shadow-sm p-4">
                  <div className="stat-number">{counts.Applied}</div>
                  <div className="stat-label">Applied</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card stat-card shadow-sm p-4">
                  <div className="stat-number">{counts.Interview}</div>
                  <div className="stat-label">Interviews</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card stat-card shadow-sm p-4">
                  <div className="stat-number">{counts.Offer}</div>
                  <div className="stat-label">Offers</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-5">
          <div className="container">
            <div className="card application-card shadow-sm p-4">
              <div className="row align-items-center">
                <div className="col-lg-6">
                  <h4 className="fw-bold mb-1">Application Status</h4>
                  <p className="text-secondary mb-4">
                    See how your job applications are progressing.
                  </p>
                  <StatusPieChart counts={counts} />
                </div>

                <div className="col-lg-6 mt-4 mt-lg-0">
                  <h5 className="fw-bold mb-4">Application Breakdown</h5>

                  <div className="status-summary-item mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="status-dot status-dot-applied" />
                        <span className="fw-semibold">Applied</span>
                      </div>
                      <strong>{counts.Applied}</strong>
                    </div>
                    <div className="progress status-progress">
                      <div
                        className="progress-bar bg-warning"
                        style={{ width: progressWidth(counts.Applied) }}
                      />
                    </div>
                  </div>

                  <div className="status-summary-item mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="status-dot status-dot-interview" />
                        <span className="fw-semibold">Interview</span>
                      </div>
                      <strong>{counts.Interview}</strong>
                    </div>
                    <div className="progress status-progress">
                      <div
                        className="progress-bar bg-primary"
                        style={{ width: progressWidth(counts.Interview) }}
                      />
                    </div>
                  </div>

                  <div className="status-summary-item mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="status-dot status-dot-offer" />
                        <span className="fw-semibold">Offer</span>
                      </div>
                      <strong>{counts.Offer}</strong>
                    </div>
                    <div className="progress status-progress">
                      <div
                        className="progress-bar bg-success"
                        style={{ width: progressWidth(counts.Offer) }}
                      />
                    </div>
                  </div>

                  <div className="status-summary-item mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="status-dot status-dot-rejected" />
                        <span className="fw-semibold">Rejected</span>
                      </div>
                      <strong>{counts.Rejected}</strong>
                    </div>
                    <div className="progress status-progress">
                      <div
                        className="progress-bar bg-danger"
                        style={{ width: progressWidth(counts.Rejected) }}
                      />
                    </div>
                  </div>

                  <div className="status-insight">
                    <div className="fw-semibold mb-1">
                      Your job search insight
                    </div>
                    <p className="text-secondary mb-0">
                      {getInsightMessage(counts)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-5">
          <div className="container">
            <div className="card application-card shadow-sm p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h4 className="fw-bold mb-1">Recent Applications</h4>
                  <p className="text-secondary mb-0">
                    Your latest job applications will appear here.
                  </p>
                </div>

                <Link to="/applications" className="btn btn-dark">
                  View All
                </Link>
              </div>

              <hr />

              {loading && (
                <div className="text-center py-4 text-secondary">
                  Loading your applications...
                </div>
              )}

              {!loading && error && (
                <div className="alert alert-danger mb-0">{error}</div>
              )}

              {!loading && !error && recentApplications.length === 0 && (
                <div className="text-center py-5">
                  <h5 className="fw-semibold">No applications yet</h5>
                  <p className="text-secondary">
                    Start by adding your first job application.
                  </p>
                  <Link to="/applications" className="btn btn-outline-dark">
                    Add Application
                  </Link>
                </div>
              )}

              {!loading &&
                !error &&
                recentApplications.map((application) => (
                  <div key={application.id} className="recent-application">
                    <div className="row align-items-center g-3">
                      <div className="col-md-5">
                        <div className="recent-company">
                          {application.company}
                        </div>
                        <div className="recent-position">
                          {application.position}
                        </div>
                      </div>

                      <div className="col-md-3">
                        <span
                          className={`status-badge ${getStatusClass(
                            application.status
                          )}`}
                        >
                          {application.status}
                        </span>
                      </div>

                      <div className="col-md-4 text-md-end">
                        <div className="recent-date">
                          Added on{" "}
                          {formatDisplayDate(
                            application.applicationDate || application.createdAt
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {toastVisible && (
        <div
          className="toast-container position-fixed top-0 end-0 p-3"
          style={{ zIndex: 1080 }}
        >
          <div
            className="toast show"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <div className="toast-header">
              <strong className="me-auto">JobVault</strong>
              <small>Welcome</small>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setToastVisible(false)}
              />
            </div>
            <div className="toast-body">
              Welcome back, {user?.name || "User"}!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
