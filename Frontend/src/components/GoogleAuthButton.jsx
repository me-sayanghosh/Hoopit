import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';

function GoogleAuthButton({
  onSuccess,
  onError,
  onButtonClick,
  label = 'Continue with Google',
  disabled = false,
}) {
  const containerRef = useRef(null);
  const [btnWidth, setBtnWidth] = useState(400);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => setBtnWidth(el.offsetWidth || 400);
    sync();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(sync);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, []);

  // Capture pointerdown on document because cross-origin iframe events do not bubble.
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (disabled) return;
      if (containerRef.current && containerRef.current.contains(e.target)) {
        setIsPressed(true);
        if (onButtonClick) onButtonClick();
      }
    };

    const handlePointerUp = () => setIsPressed(false);

    document.addEventListener('pointerdown', handlePointerDown, { capture: true });
    document.addEventListener('pointerup', handlePointerUp, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      document.removeEventListener('pointerup', handlePointerUp, { capture: true });
    };
  }, [disabled, onButtonClick]);

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => !disabled && setIsHovered(true)}
      onPointerLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      className="relative block w-full"
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform 100ms cubic-bezier(0.25, 0.46, 0.45, 0.94), filter 100ms ease',
        transform: isPressed ? 'scale(0.96)' : isHovered ? 'scale(1.015)' : 'scale(1)',
        filter: isPressed ? 'brightness(0.95)' : 'none',
      }}
    >
      <div
        className="google-custom-btn pointer-events-none select-none"
        aria-hidden="true"
        style={{ opacity: disabled ? 0.55 : 1 }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" className="shrink-0">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
        <span className="flex-1 text-center">{label}</span>
      </div>

      {!disabled && (
        <div
          aria-label="Continue with Google"
          className="absolute inset-0 z-[1] flex items-stretch overflow-hidden opacity-0"
        >
          <GoogleLogin
            onSuccess={onSuccess}
            onError={onError}
            width={btnWidth}
            size="large"
            shape="rectangular"
            text="continue_with"
            logo_alignment="left"
          />
        </div>
      )}
    </div>
  );
}

export default GoogleAuthButton;
