import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ResumeBuilderPage from "./pages/ResumeBuilderPage";
import MyResumesPage from "./pages/MyResumesPage";
import ResumeInputPage from "./pages/ResumeInputPage";
import TemplateSelectPage from "./pages/TemplateSelectPage";
import ResumePreviewPage from "./pages/ResumePreviewPage";
import ResumeAnalyzerPage from "./pages/ResumeAnalyzerPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-builder"
            element={
              <ProtectedRoute>
                <ResumeBuilderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-analyzer"
            element={
              <ProtectedRoute>
                <ResumeAnalyzerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-resumes"
            element={
              <ProtectedRoute>
                <MyResumesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-input"
            element={
              <ProtectedRoute>
                <ResumeInputPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-input/:id"
            element={
              <ProtectedRoute>
                <ResumeInputPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/templates"
            element={
              <ProtectedRoute>
                <TemplateSelectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/templates/:id"
            element={
              <ProtectedRoute>
                <TemplateSelectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-preview/:templateName"
            element={
              <ProtectedRoute>
                <ResumePreviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-preview/:templateName/:id"
            element={
              <ProtectedRoute>
                <ResumePreviewPage />
              </ProtectedRoute>
            }
          />

          {/* Direct template route aliases */}
          <Route
            path="/template1"
            element={
              <ProtectedRoute>
                <ResumePreviewPage forcedTemplate="Template1" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/template2"
            element={
              <ProtectedRoute>
                <ResumePreviewPage forcedTemplate="Template2" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/template3"
            element={
              <ProtectedRoute>
                <ResumePreviewPage forcedTemplate="Template3" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/template4"
            element={
              <ProtectedRoute>
                <ResumePreviewPage forcedTemplate="Template4" />
              </ProtectedRoute>
            }
          />

          {/* Legacy HTML route redirects */}
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/home" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/home.html"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route
            path="/login.html"
            element={<Navigate to="/login" replace />}
          />
          <Route
            path="/signup.html"
            element={<Navigate to="/signup" replace />}
          />
          <Route
            path="/applications.html"
            element={<Navigate to="/applications" replace />}
          />
          <Route
            path="/resume_builder.html"
            element={<Navigate to="/resume-builder" replace />}
          />
          <Route
            path="/my_resumes.html"
            element={<Navigate to="/my-resumes" replace />}
          />
          <Route
            path="/resume_input.html"
            element={<Navigate to="/resume-input" replace />}
          />
          <Route
            path="/template.html"
            element={<Navigate to="/templates" replace />}
          />
          <Route
            path="/Template1.html"
            element={<Navigate to="/template1" replace />}
          />
          <Route
            path="/Template2.html"
            element={<Navigate to="/template2" replace />}
          />
          <Route
            path="/Template3.html"
            element={<Navigate to="/template3" replace />}
          />
          <Route
            path="/Template4.html"
            element={<Navigate to="/template4" replace />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
