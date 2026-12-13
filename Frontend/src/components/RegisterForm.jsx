import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPasswordField from './AuthPasswordField.jsx';
import AuthSuccessOverlay from './AuthSuccessOverlay.jsx';
import GoogleAuthButton from './GoogleAuthButton.jsx';
import { isStrongPassword, isValidEmail, PASSWORD_REQUIREMENTS_MESSAGE } from '../utils/validation.js';
import { useAuth } from '../context/AuthContext.jsx';

function RegisterForm({ onSubmit, onGoogleSubmit, onSuccess, onBack }) {
  const { setUser } = useAuth();
  const [name, setName] = useState('');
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

    if (!isStrongPassword(password)) {
      setError(PASSWORD_REQUIREMENTS_MESSAGE);
      setLoading(false);
      return;
    }

    try {
      const res = await onSubmit(name, email, password);
      if (res?.user) setUser(res.user);
      setMessage('Account created successfully.');
      setName('');
      setEmail('');
      setPassword('');
      setShowSuccess(true);
      setLoading(false);
      if (onSuccess) {
        setTimeout(onSuccess, 1200);
      }
    } catch (err) {
      setError(err?.message || 'Unable to create your account right now.');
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
      setError(err?.message || 'Unable to continue with Google right now.');
    }
  };

  const handleGoogleError = () => {
    setError('Google sign up failed. Please try again.');
  };

  return (
    <>
      <AuthSuccessOverlay visible={showSuccess} label="Setting up your account…" />
      <form className="auth-form" onSubmit={handleSubmit}>
        {onBack ? (
          <button type="button" className="auth-back-link" onClick={onBack}>
            Back to sign up options
          </button>
        ) : null}

        <div className="auth-heading">
          <h2>Create your account</h2>
          <p>Set up access in a few quick steps.</p>
        </div>

        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            autoComplete="name"
            required
          />
        </label>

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
          placeholder="Create a password"
          autoComplete="new-password"
        />

        <p className="auth-note">{PASSWORD_REQUIREMENTS_MESSAGE}</p>

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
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
          <p className="auth-message is-error">Google sign up is not configured yet.</p>
        )}

        {message ? <p className="auth-message is-success">{message}</p> : null}
        {error ? <p className="auth-message is-error">{error}</p> : null}

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Login instead
          </Link>
        </p>
      </form>
    </>
  );
}

export default RegisterForm;
