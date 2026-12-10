import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Footer({ showResumeLink = true }) {
  const { isAuthenticated } = useAuth();

  return (
    <footer>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center flex-wrap">
          <div>
            <div className="footer-brand">JobVault</div>
            <div className="footer-text">
              Track your applications. Manage your career.
            </div>
          </div>

          <div className="mt-3 mt-md-0">
            <Link to="/#features" className="footer-link">
              Features
            </Link>
            <Link to="/#how" className="footer-link">
              How It Works
            </Link>
            <Link to="/#tracker" className="footer-link">
              Job Tracker
            </Link>
            {showResumeLink && (
              <Link to="/resume-builder" className="footer-link">
                Resume Builder
              </Link>
            )}
            {isAuthenticated && (
              <Link to="/applications" className="footer-link">
                Applications
              </Link>
            )}
          </div>
        </div>

        <div className="copyright">© 2026 JobVault. All rights reserved.</div>
      </div>
    </footer>
  );
}
