import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ variant = "app" }) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link text-white${isActive ? " active" : ""}`;

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-dark">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            JobVault
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
            aria-controls="navbarContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarContent">
            <ul className="navbar-nav mx-auto">
              <li className="nav-item">
                <NavLink className={navLinkClass} to="/" end>
                  Home
                </NavLink>
              </li>

              {variant === "landing" && (
                <>
                  {isAuthenticated && (
                    <li className="nav-item">
                      <NavLink className={navLinkClass} to="/applications">
                        Applications
                      </NavLink>
                    </li>
                  )}
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/resume-builder">
                      Resume Builder
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/resume-analyzer">
                      Resume Analyser
                    </NavLink>
                  </li>
                  {isAuthenticated && (
                    <>
                      <li className="nav-item">
                        <NavLink className={navLinkClass} to="/dashboard">
                          Dashboard
                        </NavLink>
                      </li>
                      <li className="nav-item">
                        <NavLink className={navLinkClass} to="/my-resumes">
                          My Resumes
                        </NavLink>
                      </li>
                    </>
                  )}
                  <li className="nav-item">
                    <a className="nav-link text-white" href="#features">
                      Features
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link text-white" href="#how">
                      How It Works
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link text-white" href="#tracker">
                      Job Tracker
                    </a>
                  </li>
                </>
              )}

              {variant === "app" && (
                <>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/applications">
                      Applications
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/resume-builder">
                      Resume Builder
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/resume-analyzer">
                      Resume Analyser
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/dashboard">
                      Dashboard
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/my-resumes">
                      My Resumes
                    </NavLink>
                  </li>
                </>
              )}
            </ul>

            {variant === "login" && (
              <div className="d-flex">
                <Link to="/signup" className="btn btn-light btn-sm px-3">
                  Sign Up
                </Link>
              </div>
            )}

            {variant === "signup" && (
              <div className="d-flex">
                <Link to="/login" className="btn btn-light btn-sm px-3">
                  Login
                </Link>
              </div>
            )}

            {(variant === "landing" || variant === "app") && (
              <div className="d-flex gap-2">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline-light btn-sm px-3"
                  >
                    Logout
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="btn btn-outline-light btn-sm px-3"
                    >
                      Login
                    </Link>
                    <Link to="/signup" className="btn btn-light btn-sm px-3">
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
