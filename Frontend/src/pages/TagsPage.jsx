import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getTags, getUrlsByTag } from '../api/shortUrl.api.js';

export default function TagsPage() {
  const { tag: routeTag } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(routeTag ? decodeURIComponent(routeTag) : null);
  const [tagUrls, setTagUrls] = useState([]);

  const fetchTagUrls = useCallback(
    async (tag) => {
      try {
        const res = await getUrlsByTag(tag);
        setTagUrls(res?.urls || []);
      } catch (err) {
        showToast(err?.message || 'Failed to load links for tag.', 'error');
      }
    },
    [showToast]
  );

  useEffect(() => {
    let mounted = true;
    getTags()
      .then((res) => {
        if (mounted) setTags(res?.tags || []);
      })
      .catch((err) => {
        if (mounted) showToast(err?.message || 'Failed to load tags.', 'error');
      });
    return () => {
      mounted = false;
    };
  }, [showToast]);

  useEffect(() => {
    const decoded = routeTag ? decodeURIComponent(routeTag) : null;
    setSelectedTag(decoded);
    if (decoded) {
      fetchTagUrls(decoded);
    } else {
      setTagUrls([]);
    }
  }, [routeTag, fetchTagUrls]);

  const openTag = (tag) => {
    navigate(`/tags/${encodeURIComponent(tag)}`);
  };

  return (
    <AppShell title="Tags" subtitle="Browse and filter your short links by active tags.">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
            <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">All Tags</div>
            <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-2.5">
              {tags.length ? (
                tags.map((t) => {
                  const isActive = selectedTag === t.tag;
                  return (
                    <button
                      type="button"
                      key={t.tag}
                      onClick={() => openTag(t.tag)}
                      className={`flex w-auto items-center justify-between rounded-full border px-5 py-2.5 text-left text-sm font-bold shadow-sm transition lg:w-full ${
                        isActive
                          ? 'border-blue-600 bg-blue-600 text-white shadow-[0_4px_16px_rgba(37,99,235,0.25)]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>#{t.tag}</span>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold transition ${
                          isActive
                            ? 'border-blue-700 bg-blue-700 text-blue-100'
                            : 'border-slate-200 bg-slate-50 text-slate-400'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-2 text-sm font-medium text-slate-500">
                  No tags created yet. Add tags when editing links on the dashboard!
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
            <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-base font-bold text-slate-900">
              {selectedTag ? (
                <>
                  <span>Links tagged with</span>
                  <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                    #{selectedTag}
                  </span>
                </>
              ) : (
                'Select a tag from the sidebar'
              )}
            </div>

            <div className="space-y-4">
              {tagUrls.length ? (
                tagUrls.map((u) => (
                  <div
                    key={u.id}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.05)]"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <a href={u.shortUrl} target="_blank" rel="noreferrer" className="break-all text-lg font-bold text-blue-600 hover:underline">
                          {u.shortUrl}
                        </a>
                        <p className="mt-1 truncate text-sm font-medium text-slate-500">{u.originalUrl}</p>
                      </div>

                      <a
                        href={u.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                      >
                        Visit Link &rarr;
                      </a>
                    </div>
                  </div>
                ))
              ) : selectedTag ? (
                <div className="py-4 text-center text-sm font-medium text-slate-500">No links for this tag.</div>
              ) : (
                <div className="py-10 text-center text-sm font-medium text-slate-400">
                  Select any tag on the left side to filter and display all corresponding short URLs.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
