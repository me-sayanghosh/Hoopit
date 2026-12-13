import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { useToast } from '../hooks/useToast.js';
import { getTags, getUrlsByTag } from '../api/shortUrl.api.js';

export default function TagsPage() {
  const { tag: routeTag } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const selectedTag = routeTag ? decodeURIComponent(routeTag) : null;
  const [tags, setTags] = useState([]);
  const [tagUrls, setTagUrls] = useState([]);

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
    if (!selectedTag) return;
    let mounted = true;
    getUrlsByTag(selectedTag)
      .then((res) => {
        if (mounted) setTagUrls(res?.urls || []);
      })
      .catch((err) => {
        if (mounted) showToast(err?.message || 'Failed to load links for tag.', 'error');
      });
    return () => {
      mounted = false;
    };
  }, [selectedTag, showToast]);

  const visibleUrls = selectedTag ? tagUrls : [];

  const openTag = (tag) => {
    navigate(`/tags/${encodeURIComponent(tag)}`);
  };

  return (
    <AppShell title="Tags" subtitle="Browse and filter your short links by active tags.">
      <div className="grid divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="lg:col-span-4">
          <div className="p-5">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">All Tags</div>
            <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-0.5">
              {tags.length ? (
                tags.map((t) => {
                  const isActive = selectedTag === t.tag;
                  return (
                    <button
                      type="button"
                      key={t.tag}
                      onClick={() => openTag(t.tag)}
                      className={`flex w-auto items-center justify-between rounded-md px-3 py-2 text-left text-xs font-medium transition-colors lg:w-full ${
                        isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="truncate">#{t.tag}</span>
                      <span
                        className={`ml-2 shrink-0 tabular-nums text-[11px] ${
                          isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-2 text-xs text-slate-500">
                  No tags created yet. Add tags when creating or editing links on the dashboard.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900">
              {selectedTag ? (
                <>
                  <span>Links tagged with</span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                    #{selectedTag}
                  </span>
                </>
              ) : (
                'Select a tag from the sidebar'
              )}
            </div>

            {visibleUrls.length ? (
              <div className="-mx-5 -mb-5 divide-y divide-slate-100">
                {visibleUrls.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col gap-2.5 px-5 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <a href={u.shortUrl} target="_blank" rel="noreferrer" className="block truncate text-[13px] font-medium text-slate-900 transition-colors hover:text-blue-600">
                        {u.shortUrl.replace(/^https?:\/\//, '')}
                      </a>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{u.originalUrl}</p>
                    </div>

                    <a
                      href={u.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Visit Link &rarr;
                    </a>
                  </div>
                ))}
              </div>
            ) : selectedTag ? (
              <div className="py-10 text-center text-xs text-slate-500">No links for this tag.</div>
            ) : (
              <div className="py-10 text-center text-xs text-slate-400">
                Select any tag on the left to filter and display its short URLs.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
