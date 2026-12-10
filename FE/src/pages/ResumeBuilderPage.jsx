import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/resumes.css";

export default function ResumeBuilderPage() {
  useEffect(() => {
    document.title = "JobVault - Resume Builder";
  }, []);

  return (
    <div className="resume-builder-page d-flex flex-column min-vh-100">
      <Navbar variant="app" />

      <main>
        <section className="resume-hero">
          <div className="container">
            <div className="card resume-card shadow-sm text-center">
              <div className="resume-icon">CV</div>
              <h1>Resume Builder</h1>
              <p className="fs-5 mt-3 mb-4">
                Create a professional resume that helps you stand out from the
                competition.
              </p>

              <div>
                <Link to="/resume-input" className="btn btn-dark px-4 py-2">
                  Create Resume
                </Link>
              </div>

              <div className="row feature-row">
                <div className="col-12 col-md-4">
                  <div className="feature-box">
                    <div className="fw-bold fs-5">01</div>
                    <div className="feature-title">Easy to Build</div>
                    <div className="feature-text">
                      Enter your information step by step.
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="feature-box">
                    <div className="fw-bold fs-5">02</div>
                    <div className="feature-title">Multiple Templates</div>
                    <div className="feature-text">
                      Choose from different professional designs.
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="feature-box">
                    <div className="fw-bold fs-5">03</div>
                    <div className="feature-title">Ready to Download</div>
                    <div className="feature-text">
                      Print or save your resume as a PDF.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer showResumeLink={false} />
    </div>
  );
}
