import { Link } from 'react-router-dom';
import StickyNote from './HeroStickyNote.jsx';

function AuthLayout({ title, description, children, compact = false }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#f5f5f5] font-sans">
      <div className="radial-dots-bg pointer-events-none fixed inset-0 z-0" />

      <header className="relative z-30 flex w-full items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <Link to="/" className="text-xl font-bold tracking-tight text-gray-900">
          hoopit
        </Link>
        <Link
          to="/"
          aria-label="Back to home"
          title="Back to home"
          className="z-40 inline-flex h-11 w-11 transform-gpu items-center justify-center rounded-xl p-2 shadow-lg transition-transform hover:scale-105 active:scale-95"
          style={{ background: 'linear-gradient(135deg,#2fa8ff 0%,#0b64e6 60%)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-start justify-center px-4 pb-4 pt-2 sm:items-center sm:p-4">
        <div className="auth-sticky-notes absolute left-6 top-9 z-20 flex-col gap-2">
          <div className="auth-animate-note-1 origin-top-left">
            <div className="-ml-2 -rotate-6">
              <StickyNote style={{ width: 140, padding: '10px 10px 14px' }}>Quick location notes</StickyNote>
            </div>
          </div>
          <div className="auth-animate-note-2">
            <div className="-ml-1 rotate-4">
              <StickyNote style={{ width: 120, padding: '8px 10px 12px' }}>Find where ?</StickyNote>
            </div>
          </div>
        </div>

        <div className={`auth-card-wrap ${compact ? 'is-compact' : 'is-default'} auth-animate-card z-10`}>
          <div className="auth-animate-header mb-5 text-center sm:mb-8">
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
            {description && <p className="text-[0.95rem] text-gray-500">{description}</p>}
          </div>

          <div className="auth-card-body auth-animate-body rounded-2xl border border-gray-100 bg-white shadow-sm">
            {children}
          </div>
        </div>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-gray-400 sm:py-8 sm:text-sm">
        &copy; {new Date().getFullYear()} Hoopit Inc. All rights reserved.
      </footer>
    </div>
  );
}

export default AuthLayout;
