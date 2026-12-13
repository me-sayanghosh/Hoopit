function AuthSuccessOverlay({ visible, label = 'Taking you in…' }) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3.5 bg-white/95 backdrop-blur-sm"
      aria-live="polite"
      aria-label="Redirecting…"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>

      <p className="m-0 text-sm font-medium text-slate-700">{label}</p>
    </div>
  );
}

export default AuthSuccessOverlay;
