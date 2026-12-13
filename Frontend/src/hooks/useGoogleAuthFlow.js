import { useCallback, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export function useGoogleAuthFlow({ onGoogleSubmit, onSuccess, errorMessage }) {
  const { setUser } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const handleGoogleSuccess = useCallback(
    async ({ credential }) => {
      setGoogleError('');
      setGoogleLoading(true);
      setShowSuccess(true);

      try {
        const res = await onGoogleSubmit(credential);
        if (res?.user) setUser(res.user);
        if (onSuccess) {
          setTimeout(onSuccess, 1200);
        }
      } catch (err) {
        setShowSuccess(false);
        setGoogleLoading(false);
        setGoogleError(err?.message || errorMessage || 'Unable to continue with Google right now.');
      }
    },
    [onGoogleSubmit, onSuccess, setUser, errorMessage]
  );

  const handleGoogleError = useCallback(() => {
    setGoogleLoading(false);
    setGoogleError(errorMessage || 'Google authentication failed. Please try again.');
  }, [errorMessage]);

  return {
    googleLoading,
    showSuccess,
    setShowSuccess,
    googleError,
    setGoogleError,
    handleGoogleSuccess,
    handleGoogleError,
  };
}
