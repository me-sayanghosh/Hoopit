import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { useGoogleOAuth } from '@react-oauth/google';

// Google Identity Services warns and can drop callbacks if accounts.id.initialize() runs multiple times.
let initializedClientId = null;
let latestOnSuccess = null;
let latestOnError = null;

function extractClientId(credentialResponse) {
  return credentialResponse?.clientId ?? credentialResponse?.client_id;
}

function GoogleAuthButton({
  onSuccess,
  onError,
  onButtonClick,
  label = 'Continue with Google',
  disabled = false,
}) {
  const containerRef = useRef(null);
  const gsiHostRef = useRef(null);
  const { clientId, locale, scriptLoadedSuccessfully } = useGoogleOAuth();
  const [btnWidth, setBtnWidth] = useState(0);

  useEffect(() => {
    latestOnSuccess = onSuccess;
    latestOnError = onError;
  }, [onSuccess, onError]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const sync = () => {
      const measured = Math.round(el.offsetWidth || 352);
      const clamped = Math.min(400, Math.max(200, measured));
      setBtnWidth((prev) => (prev === clamped ? prev : clamped));
    };

    sync();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(sync);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, []);

  useEffect(() => {
    const gsiId = window?.google?.accounts?.id;
    const host = gsiHostRef.current;
    if (!scriptLoadedSuccessfully || !gsiId || !clientId || !host || !btnWidth) {
      return;
    }

    if (initializedClientId !== clientId) {
      gsiId.initialize({
        client_id: clientId,
        ux_mode: 'popup',
        cancel_on_tap_outside: true,
        callback: (credentialResponse) => {
          if (!credentialResponse?.credential) {
            latestOnError?.();
            return;
          }
          latestOnSuccess?.({
            credential: credentialResponse.credential,
            clientId: extractClientId(credentialResponse),
            select_by: credentialResponse.select_by,
          });
        },
      });
      initializedClientId = clientId;
    }

    host.innerHTML = '';
    // Render Google's button visibly so GSI IntersectionObserver visibility checks never block clicks.
    gsiId.renderButton(host, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      logo_alignment: 'left',
      width: btnWidth,
      ...(locale ? { locale } : {}),
    });
  }, [scriptLoadedSuccessfully, clientId, locale, btnWidth]);

  return (
    <div
      ref={containerRef}
      onClickCapture={() => {
        if (!disabled && onButtonClick) onButtonClick();
      }}
      className="relative flex w-full justify-center"
      style={{
        minHeight: 40,
        opacity: disabled ? 0.55 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      {!scriptLoadedSuccessfully ? (
        <div
          className="google-custom-btn select-none"
          aria-label={label}
          style={{ opacity: 0.7 }}
        >
          <span className="flex-1 text-center">{label}</span>
        </div>
      ) : null}
      <div
        ref={gsiHostRef}
        aria-label={label}
        className={scriptLoadedSuccessfully ? 'flex w-full justify-center' : 'hidden'}
      />
    </div>
  );
}

export default GoogleAuthButton;
