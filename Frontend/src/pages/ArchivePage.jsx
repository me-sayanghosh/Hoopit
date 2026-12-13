import { useEffect, useRef, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getArchivedShortUrls, updateShortUrl, deleteShortUrl } from '../api/shortUrl.api.js';

export default function ArchivePage() {
  const { showToast, hideToast } = useToast();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [restoringId, setRestoringId] = useState(null);
  const undoTimerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await getArchivedShortUrls();
        if (mounted) setUrls(res?.urls || []);
      } catch (err) {
        if (mounted) showToast(err?.message || 'Failed to load archived links.', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  useEffect(() => () => clearTimeout(undoTimerRef.current), []);

  const restore = async (id) => {
    try {
      setRestoringId(id);
      await updateShortUrl(id, { archived: false });
      setUrls((s) => s.filter((u) => u.id !== id));
      showToast('Link successfully restored!', 'archive');
    } catch (err) {
      showToast(err?.message || 'Restore failed', 'error');
    } finally {
      setRestoringId(null);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    setUrls((s) => s.filter((u) => u.id !== target.id));

    const handleUndo = () => {
      clearTimeout(undoTimerRef.current);
      hideToast();
      setUrls((s) => [target, ...s]);
    };

    showToast('Link permanently deleted', 'delete', {
      actionLabel: 'Undo',
      onAction: handleUndo,
    });

    clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(async () => {
      hideToast();
      try {
        await deleteShortUrl(target.id);
      } catch (err) {
        setUrls((s) => [target, ...s]);
        showToast(err?.message || 'Delete failed', 'error');
      }
    }, 4000);
  };

  if (loading) {
    return (
      <AppShell title="Archived Links" subtitle="Manage and restore your archived short links.">
        <div className="animate-pulse space-y-4">
          <div className="grid gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="h-5 w-1/3 rounded bg-slate-200" />
                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="h-8 w-20 rounded-full bg-slate-200" />
                    <div className="h-8 w-36 rounded-full bg-slate-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Archived Links" subtitle="Manage and restore your archived short links.">
      <div className="space-y-4">
        {urls.length ? (
          <div className="grid gap-4">
            {urls.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <a href={item.shortUrl} target="_blank" rel="noreferrer" className="break-all text-lg font-bold text-slate-800 hover:text-blue-600 hover:underline">
                      {item.shortUrl}
                    </a>
                    <p className="mt-1 truncate text-sm font-medium text-slate-500">{item.originalUrl}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      disabled={restoringId !== null}
                      onClick={() => restore(item.id)}
                      className="flex min-w-[90px] items-center justify-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-5 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-100/70 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                    >
                      {restoringId === item.id ? (
                        <>
                          <svg className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-700" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Restoring...</span>
                        </>
                      ) : (
                        'Restore'
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={restoringId !== null}
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-full border border-rose-100 bg-rose-50 px-5 py-2 text-xs font-bold text-rose-600 shadow-sm transition hover:bg-rose-100/70 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                    >
                      Delete Permanently
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm font-medium text-slate-500">
            No archived links found.
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete permanently?"
        confirmLabel="Yes, Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      >
        <p className="mb-3 text-sm font-medium text-slate-500">
          This action cannot be undone. The link will be removed forever.
        </p>
        {deleteTarget && (
          <div className="rounded-2xl border border-rose-100 bg-rose-50/60 px-4 py-3">
            <p className="truncate text-sm font-bold text-rose-700">{deleteTarget.shortUrl}</p>
            <p className="mt-0.5 truncate text-xs font-medium text-rose-400">{deleteTarget.originalUrl}</p>
          </div>
        )}
      </ConfirmModal>
    </AppShell>
  );
}
