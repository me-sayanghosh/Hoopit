import { useState } from 'react';
import { Link } from 'react-router-dom';
import StickyNote from '../components/HeroStickyNote.jsx';
import { shortenUrl } from '../api/shortUrl.api.js';

function TryNowPage() {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShortUrl('');
    setCopied(false);

    try {
      const data = await shortenUrl({ url });
      setShortUrl(data.shortUrl);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to shorten URL. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(shortUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
      <div className="radial-dots-bg pointer-events-none fixed inset-0 z-0 opacity-60" />

      <div className="absolute left-6 top-24 z-20 hidden flex-col gap-3 sm:left-8 sm:top-28 md:flex">
        <div className="-rotate-6">
          <StickyNote style={{ width: 140, padding: '10px 10px 12px' }}>Quick tips</StickyNote>
        </div>
        <div className="ml-2 rotate-4">
          <StickyNote style={{ width: 120, padding: '8px 10px 12px' }}>Paste & Shorten</StickyNote>
        </div>
      </div>

      <div className="absolute right-6 top-6 z-40 sm:right-8 sm:top-8">
        <Link
          to="/"
          aria-label="Back to home"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <span>&larr; Back to Home</span>
        </Link>
      </div>

      <div className="relative z-30 w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-xl font-extrabold text-blue-600">
            ⚡
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Try Hoopit</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">Shorten your URL instantly. No account required.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your long URL here..."
            required
            className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={loading || !url}
            className="w-full rounded-full bg-blue-600 py-3 text-sm font-bold text-white shadow-[0_4px_20px_rgba(37,99,235,0.3)] transition hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-50"
          >
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-center text-xs font-bold text-red-600">
            {error}
          </div>
        )}

        {shortUrl && (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Short URL</p>
            <div className="flex items-center justify-between gap-4">
              <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="truncate text-sm font-bold text-blue-600 hover:underline">
                {shortUrl}
              </a>
              <div className="relative">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                {copied && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-2 whitespace-nowrap rounded-lg bg-emerald-500 px-3 py-1 text-[10px] font-extrabold text-white shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
                  >
                    Copied!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TryNowPage;
