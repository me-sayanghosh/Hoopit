import { useEffect, useState } from 'react';

function AuthSuccessOverlay({ visible, label = 'Taking you in…' }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible) {
      const t = requestAnimationFrame(() => setShow(true));
      return () => cancelAnimationFrame(t);
    }
    setShow(false);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-5 bg-white/92 backdrop-blur-md transition-opacity duration-300"
      style={{ opacity: show ? 1 : 0 }}
      aria-live="polite"
      aria-label="Redirecting…"
    >
      <div className="relative h-[72px] w-[72px]">
        <span
          className="absolute inset-0 rounded-full bg-blue-600/12"
          style={{ animation: 'authPulse 1.4s ease-out infinite' }}
        />
        <svg
          width="72"
          height="72"
          viewBox="0 0 72 72"
          fill="none"
          className="absolute inset-0"
          style={{ animation: 'authSpin 0.9s linear infinite' }}
        >
          <circle cx="36" cy="36" r="28" stroke="#e5e7eb" strokeWidth="5" />
          <circle cx="36" cy="36" r="28" stroke="url(#authGrad)" strokeWidth="5" strokeLinecap="round" strokeDasharray="56 120" />
          <defs>
            <linearGradient id="authGrad" x1="0" y1="0" x2="72" y2="72" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2fa8ff" />
              <stop offset="1" stopColor="#0b64e6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            style={{ animation: 'authCheckPop 0.35s cubic-bezier(0.34,1.56,0.64,1) 0.15s both' }}
          >
            <polyline points="5,13 11,19 21,7" stroke="url(#authCheckGrad)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="authCheckGrad" x1="0" y1="0" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2fa8ff" />
                <stop offset="1" stopColor="#0b64e6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <p
        className="m-0 text-[0.95rem] font-medium tracking-[-0.01em] text-gray-700"
        style={{ animation: 'authFadeUp 0.4s ease 0.1s both' }}
      >
        {label}
      </p>

      <div className="flex gap-1.5" style={{ animation: 'authFadeUp 0.4s ease 0.2s both' }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: 'linear-gradient(135deg,#2fa8ff,#0b64e6)',
              animation: `authDotBounce 0.9s ease-in-out ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default AuthSuccessOverlay;
