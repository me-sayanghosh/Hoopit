import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const TOAST_STYLES = {
  success: {
    bg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    path: 'm4.5 12.75 6 6 9-13.5',
  },
  error: {
    bg: 'bg-rose-50 text-rose-600 border-rose-200',
    path: 'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
  },
  info: {
    bg: 'bg-blue-50 text-blue-600 border-blue-200',
    path: 'M11.25 11.25l.041-.02a.75.75 0 111.063.852l-.708 2.836a.75.75 0 001.063.852l.041-.028M12 7.5h.008v.008H12V7.5z',
  },
  copy: {
    bg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    path: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
  archive: {
    bg: 'bg-amber-50 text-amber-600 border-amber-200',
    path: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z',
  },
  delete: {
    bg: 'bg-rose-50 text-rose-600 border-rose-200',
    path: 'M14.74 9l-.34 6.6m-4.78 0L9 9m4.77-3.07l1.91.55c.51.15.86.61.86 1.15v.377m-15.318 0l1.353 13.622a2.25 2.25 0 002.25 2.25h9.081a2.25 2.25 0 002.25-2.25L18.735 7.697m-15.318 0l.524-5.23A2.244 2.244 0 005.25 2.75h13.5m-15 0h16.5',
  },
  folder: {
    bg: 'bg-sky-50 text-sky-600 border-sky-200',
    path: 'M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z',
  },
  share: {
    bg: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200',
    path: 'M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z',
  },
};

const POSITION_STYLES = {
  'bottom-center': { bottom: '24px', left: '50%', transform: 'translateX(-50%)', xPercent: -50, enterY: 60 },
  'top-center': { top: '24px', left: '50%', transform: 'translateX(-50%)', xPercent: -50, enterY: -60 },
  'bottom-right': { bottom: '24px', right: '24px', transform: 'none', xPercent: 0, enterY: 60 },
  'top-right': { top: '24px', right: '24px', transform: 'none', xPercent: 0, enterY: -60 },
};

export default function SileoToast({
  message,
  type = 'success',
  actionLabel,
  onAction,
  onClose,
  isVisible,
  position = 'bottom-center',
}) {
  const toastRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(isVisible);
  const posConfig = POSITION_STYLES[position] || POSITION_STYLES['bottom-center'];

  if (isVisible && !shouldRender) {
    setShouldRender(true);
  }

  useEffect(() => {
    if (!toastRef.current) return;

    if (isVisible) {
      gsap.killTweensOf(toastRef.current);
      gsap.fromTo(
        toastRef.current,
        { y: posConfig.enterY * 0.5, scale: 0.96, opacity: 0, xPercent: posConfig.xPercent },
        { y: 0, scale: 1, opacity: 1, xPercent: posConfig.xPercent, duration: 0.28, ease: 'power2.out', overwrite: 'auto' }
      );
    } else if (shouldRender) {
      gsap.killTweensOf(toastRef.current);
      gsap.to(toastRef.current, {
        y: posConfig.enterY * 0.4,
        scale: 0.97,
        opacity: 0,
        xPercent: posConfig.xPercent,
        duration: 0.2,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => setShouldRender(false),
      });
    }
  }, [isVisible, shouldRender, posConfig]);

  useEffect(() => {
    if (isVisible && !actionLabel) {
      const timer = setTimeout(() => {
        if (onClose) onClose();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, actionLabel, onClose]);

  if (!shouldRender || !message) return null;

  const variant = TOAST_STYLES[type] || TOAST_STYLES.success;
  const positionStyle = {
    position: 'fixed',
    zIndex: 9999,
    pointerEvents: isVisible ? 'auto' : 'none',
    ...(posConfig.top ? { top: posConfig.top } : {}),
    ...(posConfig.bottom ? { bottom: posConfig.bottom } : {}),
    ...(posConfig.left ? { left: posConfig.left } : {}),
    ...(posConfig.right ? { right: posConfig.right } : {}),
    transform: posConfig.transform,
  };

  return (
    <div
      ref={toastRef}
      style={positionStyle}
      className="flex w-[calc(100%-2rem)] max-w-[420px] items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 shadow-md sm:w-auto sm:max-w-xl"
    >
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${variant.bg}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d={variant.path} />
        </svg>
      </div>

      <span className="min-w-0 flex-1 truncate text-xs font-medium tracking-tight text-slate-800 sm:text-sm">
        {message}
      </span>

      {actionLabel && onAction ? (
        <>
          <div className="h-4 w-px shrink-0 bg-slate-200" />
          <button
            type="button"
            onClick={() => {
              onAction();
              if (onClose) onClose();
            }}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 sm:text-sm"
          >
            {actionLabel}
          </button>
        </>
      ) : (
        <>
          <div className="h-4 w-px shrink-0 bg-slate-200" />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap pr-0.5 text-xs font-medium text-slate-400 transition-colors hover:text-slate-700"
            aria-label="Dismiss toast"
            title="Dismiss toast"
          >
            ✕
          </button>
        </>
      )}
    </div>
  );
}
