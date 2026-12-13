import { useEffect, useRef, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../hooks/useToast.js';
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

  const archiveColumns = [
    {
      key: 'shortUrl',
      header: 'Short URL',
      cellClassName: 'max-w-[280px]',
      render: (item) => (
        <a
          href={item.shortUrl}
          target="_blank"
          rel="noreferrer"
          className="block truncate text-[13px] font-medium text-slate-900 transition-colors hover:text-blue-600"
        >
          {item.shortUrl.replace(/^https?:\/\//, '')}
        </a>
      ),
    },
    {
      key: 'originalUrl',
      header: 'Original URL',
      cellClassName: 'max-w-[360px]',
      render: (item) => (
        <span className="block truncate text-xs text-slate-500" title={item.originalUrl}>
          {item.originalUrl}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            disabled={restoringId !== null}
            onClick={() => restore(item.id)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-50"
          >
            {restoringId === item.id ? (
              <>
                <svg className="h-3 w-3 shrink-0 animate-spin text-slate-600" fill="none" viewBox="0 0 24 24">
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
            className="rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:pointer-events-none disabled:opacity-50"
          >
            Delete Permanently
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <AppShell title="Archived Links" subtitle="Manage and restore your archived short links.">
        <div className="animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3">
            <div className="h-3 w-1/2 rounded bg-slate-200" />
          </div>
          <div className="divide-y divide-slate-200/80">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="h-3.5 w-40 rounded bg-slate-200" />
                <div className="hidden h-3 w-64 rounded bg-slate-200 sm:block" />
                <div className="h-7 w-36 rounded-md bg-slate-200" />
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
          <DataTable columns={archiveColumns} rows={urls} rowKey="id" />
        ) : (
          <EmptyState
            title="No archived links"
            description="Links you archive from your dashboard will appear here for restoration or permanent removal."
          />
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
        <p className="mb-3 text-sm text-slate-600">
          This action cannot be undone. The link will be removed forever.
        </p>
        {deleteTarget && (
          <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2.5">
            <p className="truncate text-xs font-semibold text-rose-700">{deleteTarget.shortUrl}</p>
            <p className="mt-0.5 truncate text-xs text-rose-500">{deleteTarget.originalUrl}</p>
          </div>
        )}
      </ConfirmModal>
    </AppShell>
  );
}
