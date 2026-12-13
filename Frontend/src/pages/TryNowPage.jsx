import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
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
    <div className="flex min-h-screen flex-col bg-[#fafafa] font-sans text-slate-900">
      <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <Link to="/" aria-label="HoopIt home">
          <BrandLogo />
        </Link>
        <Link
          to="/"
          aria-label="Back to home"
          className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          &larr; Back to Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
          <div className="mb-5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Try HoopIt</h1>
            <p className="mt-1 text-xs text-slate-500">Shorten a URL instantly without signing in.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste your long URL here..."
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-400"
            />
            <button
              type="submit"
              disabled={loading || !url}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-50"
            >
              {loading ? 'Shortening...' : 'Shorten URL'}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {shortUrl && (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">Your Short URL</p>
              <div className="flex items-center justify-between gap-3">
                <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="truncate text-xs font-medium text-blue-600 hover:underline">
                  {shortUrl}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default TryNowPage;
