import { useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="me-2"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function ConfiguredGoogleButton({ onSuccess, onError, disabled }) {
  const { googleLogin } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const handleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      onError?.("Google did not return a credential token.");
      return;
    }

    setSubmitting(true);
    try {
      await googleLogin(credentialResponse.credential);
      onSuccess?.();
    } catch (err) {
      onError?.(err.message || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`d-flex justify-content-center${
        disabled || submitting ? " opacity-50 pe-none" : ""
      }`}
    >
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.("Google sign-in was cancelled or failed.")}
        theme="outline"
        size="large"
        shape="rectangular"
        text="continue_with"
        width="320"
      />
    </div>
  );
}

export default function GoogleAuthButton({
  onSuccess,
  onError,
  disabled = false,
}) {
  const handleUnconfiguredClick = () => {
    onError?.(
      "Google Sign-In requires VITE_GOOGLE_CLIENT_ID in your frontend .env and GOOGLE_CLIENT_ID in backend .env."
    );
  };

  return (
    <div className="mt-3">
      <div className="auth-divider my-3">
        <span>OR</span>
      </div>

      {GOOGLE_CLIENT_ID ? (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <ConfiguredGoogleButton
            onSuccess={onSuccess}
            onError={onError}
            disabled={disabled}
          />
        </GoogleOAuthProvider>
      ) : (
        <button
          type="button"
          className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center"
          onClick={handleUnconfiguredClick}
          disabled={disabled}
        >
          <GoogleIcon />
          Continue with Google
        </button>
      )}
    </div>
  );
}
