import { Link } from 'react-router-dom';

function AuthLayout({ title, description, children, compact = false }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#fafafa] font-sans">
      <header className="relative z-30 flex w-full items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <Link to="/" className="text-xl font-bold tracking-tight text-gray-900">
          hoopit
        </Link>
        <Link
          to="/"
          aria-label="Back to home"
          title="Back to home"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-start justify-center px-4 pb-4 pt-2 sm:items-center sm:p-4">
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
