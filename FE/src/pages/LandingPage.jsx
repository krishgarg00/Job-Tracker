import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "../styles/landing.css";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "JobVault - Track Your Career";
  }, []);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  const primaryCtaPath = isAuthenticated ? "/dashboard" : "/signup";

  return (
    <div className="landing-page d-flex flex-column min-vh-100">
      <Navbar variant="landing" />

      <main>
        <section className="hero">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-7">
                <div className="hero-eyebrow">
                  <span className="hero-eyebrow-dot" />
                  YOUR CAREER, ONE PLACE
                </div>

                <h1 className="mt-3">
                  Your job search,
                  <br />
                  <span>organized.</span>
                </h1>

                <p className="mt-4">
                  Stop losing track of applications, interviews and
                  opportunities. JobVault keeps your entire job search organized
                  in one simple place.
                </p>

                <div className="hero-buttons d-flex gap-3 flex-wrap">
                  <Link to={primaryCtaPath} className="btn btn-dark">
                    Start Tracking Free
                  </Link>

                  <a href="#how" className="btn btn-outline-dark">
                    See How It Works
                  </a>
                </div>

                <div className="hero-note">
                  <strong>New:</strong>
                  Build a professional resume with JobVault&apos;s Resume
                  Builder.
                </div>
              </div>

              <div className="col-lg-5">
                <div className="dashboard-preview">
                  <div className="preview-window">
                    <div className="preview-top">
                      <div className="preview-title">JobVault Dashboard</div>
                      <div className="preview-button">+ Add Application</div>
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <div className="preview-stat">
                          <div className="preview-number">24</div>
                          <div className="preview-label">Applications</div>
                        </div>
                      </div>

                      <div className="col-6">
                        <div className="preview-stat">
                          <div className="preview-number">7</div>
                          <div className="preview-label">Interviews</div>
                        </div>
                      </div>

                      <div className="col-6">
                        <div className="preview-stat">
                          <div className="preview-number">3</div>
                          <div className="preview-label">Offers</div>
                        </div>
                      </div>

                      <div className="col-6">
                        <div className="preview-stat">
                          <div className="preview-number">14</div>
                          <div className="preview-label">Active</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="preview-badge">
                    <div className="preview-badge-title">Resume Builder</div>
                    <div className="preview-badge-text">
                      Create your professional resume
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="container">
            <div className="text-center">
              <h2 className="section-title">
                Everything you need to manage your job search
              </h2>
              <p className="section-subtitle">
                Keep every opportunity organized, from the first application to
                the final offer.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-md-6 col-lg-3">
                <div className="feature-card">
                  <div className="feature-number">01</div>
                  <h4>Track Applications</h4>
                  <p>
                    Add companies, positions, locations, dates and job links so
                    every application is easy to find.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-3">
                <div className="feature-card">
                  <div className="feature-number">02</div>
                  <h4>Monitor Progress</h4>
                  <p>
                    Keep track of whether an application is applied, in
                    interview, rejected or offered.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-3">
                <div className="feature-card">
                  <div className="feature-number">03</div>
                  <h4>Stay Organized</h4>
                  <p>
                    See your job search from one dashboard instead of managing
                    multiple spreadsheets.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-3">
                <div className="feature-card resume-feature">
                  <div className="feature-number">04</div>
                  <h4>Build Your Resume</h4>
                  <p>
                    Create a professional resume using clean, modern templates
                    designed for your career goals.
                  </p>
                  <Link
                    to="/resume-builder"
                    className="btn btn-outline-light btn-sm mt-3"
                  >
                    Create Resume
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="toolkit">
          <div className="container">
            <div className="toolkit-card">
              <div className="row align-items-center g-5">
                <div className="col-lg-7">
                  <div className="toolkit-label">
                    <span className="toolkit-dot" />
                    CAREER TOOLKIT
                  </div>

                  <h2>
                    Your career. <span>One powerful workspace.</span>
                  </h2>

                  <p className="toolkit-description mt-3">
                    Build a professional resume and manage your job search from
                    one focused workspace. Choose a modern template, keep your
                    resume ready and stay organized for every opportunity.
                  </p>

                  <div className="toolkit-features">
                    <div className="toolkit-feature">
                      <div className="feature-check">✓</div>
                      <div>
                        <strong>Professional Templates</strong>
                        <small>Clean and modern resume designs</small>
                      </div>
                    </div>

                    <div className="toolkit-feature">
                      <div className="feature-check">✓</div>
                      <div>
                        <strong>Easy Resume Editing</strong>
                        <small>Update your resume whenever you need</small>
                      </div>
                    </div>

                    <div className="toolkit-feature">
                      <div className="feature-check">✓</div>
                      <div>
                        <strong>Print Ready</strong>
                        <small>Keep your resume ready to share</small>
                      </div>
                    </div>

                    <div className="toolkit-feature">
                      <div className="feature-check">✓</div>
                      <div>
                        <strong>Job Application Tracking</strong>
                        <small>Manage opportunities with JobVault</small>
                      </div>
                    </div>
                  </div>

                  <div className="toolkit-action">
                    <Link to="/resume-builder" className="btn btn-dark">
                      Explore Resume Builder <span>→</span>
                    </Link>

                    <div className="toolkit-mini-text">
                      <strong>JobVault</strong>
                      <br />
                      Your career, organized.
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="resume-showcase">
                    <div className="showcase-top">
                      <span>RESUME BUILDER</span>
                      <span className="ready-badge">READY</span>
                    </div>

                    <div className="resume-sheet">
                      <div className="resume-header">
                        <div>
                          <div className="resume-name">YOUR NAME</div>
                          <div className="resume-role">SOFTWARE DEVELOPER</div>
                        </div>
                        <div className="resume-initial">YN</div>
                      </div>

                      <div className="resume-contact">
                        your@email.com &nbsp; • &nbsp; LinkedIn &nbsp; • &nbsp;
                        Portfolio
                      </div>

                      <div className="resume-section-title">EXPERIENCE</div>
                      <div className="resume-line large" />
                      <div className="resume-line medium" />
                      <div className="resume-line small" />

                      <div className="resume-section-title">EDUCATION</div>
                      <div className="resume-line large" />
                      <div className="resume-line medium" />

                      <div className="resume-section-title">SKILLS</div>
                      <div className="resume-skills">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>

                    <div className="showcase-bottom">
                      <span>Professional Template</span>
                      <span>JobVault</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section bg-white">
          <div className="container">
            <div className="text-center">
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle">
                Start tracking your applications in just a few simple steps.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-md-4">
                <div className="step-card">
                  <div className="step-number">1</div>
                  <h5>Create Your Account</h5>
                  <p>
                    Sign up for JobVault and create your personal dashboard.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="step-card">
                  <div className="step-number">2</div>
                  <h5>Add Applications</h5>
                  <p>Save the details of every job you apply for.</p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="step-card">
                  <div className="step-number">3</div>
                  <h5>Track Your Progress</h5>
                  <p>
                    Update application statuses and manage your opportunities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="tracker" className="section tracker-section">
          <div className="container">
            <div className="text-center">
              <h2 className="section-title">One place for every application</h2>
              <p className="section-subtitle">
                Know exactly where you stand with every opportunity.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-md-3">
                <div className="tracker-card">
                  <h5>Applied</h5>
                  <p>Keep a record of every position you&apos;ve applied for.</p>
                  <span className="tracker-status">Applications</span>
                </div>
              </div>

              <div className="col-md-3">
                <div className="tracker-card">
                  <h5>Interview</h5>
                  <p>Never miss an interview opportunity.</p>
                  <span className="tracker-status">Interviews</span>
                </div>
              </div>

              <div className="col-md-3">
                <div className="tracker-card">
                  <h5>Offer</h5>
                  <p>Keep your successful opportunities organized.</p>
                  <span className="tracker-status">Offers</span>
                </div>
              </div>

              <div className="col-md-3">
                <div className="tracker-card">
                  <h5>Rejected</h5>
                  <p>Keep your complete job search history available.</p>
                  <span className="tracker-status">History</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="container">
            <h2>Ready to organize your job search?</h2>
            <p>Create your JobVault account and start tracking today.</p>
            <Link to={primaryCtaPath} className="btn btn-dark">
              Get Started
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
