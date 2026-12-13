import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import RegisterForm from '../components/RegisterForm.jsx';
import AuthSuccessOverlay from '../components/AuthSuccessOverlay.jsx';
import GoogleAuthButton from '../components/GoogleAuthButton.jsx';
import { googleLoginUser, registerUser } from '../api/user.api.js';
import { useGoogleAuthFlow } from '../hooks/useGoogleAuthFlow.js';

function RegisterPage() {
  const navigate = useNavigate();
  const [showCredentials, setShowCredentials] = useState(false);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  const {
    googleLoading,
    showSuccess,
    googleError,
    handleGoogleSuccess,
    handleGoogleError,
  } = useGoogleAuthFlow({
    onGoogleSubmit: googleLoginUser,
    onSuccess: () => navigate('/dashboard'),
    errorMessage: 'Unable to continue with Google right now.',
  });

  if (showCredentials) {
    return (
      <AuthLayout>
        <RegisterForm
          onSubmit={registerUser}
          onGoogleSubmit={googleLoginUser}
          onSuccess={() => navigate('/dashboard')}
          onBack={() => setShowCredentials(false)}
        />
      </AuthLayout>
    );
  }

  return (
    <>
      <AuthSuccessOverlay visible={showSuccess} label="Setting up your account…" />
      <AuthLayout compact>
        <div className="auth-choice">
          <div className="auth-heading">
            <h2>Create your account</h2>
            <p>Choose how you want to start.</p>
          </div>

          <button
            type="button"
            className="auth-button auth-choice-button"
            onClick={() => setShowCredentials(true)}
            disabled={googleLoading}
          >
            Register with credentials
          </button>

          <div className="auth-divider">
            <span>or</span>
          </div>

          {googleClientId ? (
            <div className="google-auth-button">
              <GoogleAuthButton
                label="Continue with Google"
                disabled={googleLoading}
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
              />
            </div>
          ) : (
            <p className="auth-message is-error">Google sign up is not configured yet.</p>
          )}

          {googleError ? <p role="alert" className="auth-message is-error">{googleError}</p> : null}

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Login instead
            </Link>
          </p>
        </div>
      </AuthLayout>
    </>
  );
}

export default RegisterPage;
