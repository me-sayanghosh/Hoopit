import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPasswordField from './AuthPasswordField.jsx';
import AuthSuccessOverlay from './AuthSuccessOverlay.jsx';
import GoogleAuthButton from './GoogleAuthButton.jsx';
import { isValidEmail } from '../utils/validation.js';
import { useAuth } from '../context/AuthContext.jsx';

function LoginForm({ onSubmit, onGoogleSubmit, onSuccess }) {
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const res = await onSubmit(email, password);
      if (res?.user) setUser(res.user);
      setPassword('');
      setMessage('You are signed in.');
      setShowSuccess(true);
      setLoading(false);
      if (onSuccess) {
        setTimeout(onSuccess, 1200);
      }
    } catch (err) {
      setError(err?.message || 'Unable to sign in right now.');
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async ({ credential }) => {
    setError('');
    setShowSuccess(true);

    try {
      const res = await onGoogleSubmit(credential);
      if (res?.user) setUser(res.user);
      if (onSuccess) {
        setTimeout(onSuccess, 1200);
      }
    } catch (err) {
      setShowSuccess(false);
      setError(err?.message || 'Unable to sign in with Google right now.');
    }
  };

  const handleGoogleError = () => {
    setError('Google sign in failed. Please try again.');
  };

  return (
    <>
      <AuthSuccessOverlay visible={showSuccess} label="Signing you in…" />
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-heading">
          <h2>Welcome back</h2>
          <p>Use your email and password to continue.</p>
        </div>

        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            required
          />
        </label>

        <AuthPasswordField
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <div className="auth-row justify-end">
          <Link to="/forgot-password" className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <div className="auth-divider">
          <span>or</span>
        </div>

        {googleClientId ? (
          <div className="google-auth-button">
            <GoogleAuthButton
              label="Continue with Google"
              disabled={loading}
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />
          </div>
        ) : (
          <p className="auth-message is-error">Google sign in is not configured yet.</p>
        )}

        {message ? <p className="auth-message is-success">{message}</p> : null}
        {error ? <p className="auth-message is-error">{error}</p> : null}

        <p className="auth-switch">
          New here?{' '}
          <Link to="/register" className="auth-link">
            Create an account
          </Link>
        </p>
      </form>
    </>
  );
}

export default LoginForm;
