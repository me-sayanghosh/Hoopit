import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute({ children }) {
  const { status, refreshUser } = useAuth();

  useEffect(() => {
    if (status === 'idle') {
      refreshUser();
    }
  }, [status, refreshUser]);

  if (status === 'idle' || status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
          <p className="text-xs font-medium tracking-wide text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />;
  }

  return children;
}
