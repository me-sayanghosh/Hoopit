import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../hooks/useToast.js';
import { getMyShortUrls, deleteShortUrl } from '../api/shortUrl.api.js';
import { formatDate } from '../utils/formatters.js';

export default function DraftsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await getMyShortUrls();
        if (mounted) setDrafts(res?.drafts || []);
      } catch (err) {
        if (mounted) showToast(err?.message || 'Failed to load drafts.', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteShortUrl(deleteTarget);
      setDrafts((s) => s.filter((d) => d.id !== deleteTarget));
      setDeleteTarget(null);
      showToast('Draft deleted successfully.', 'delete');
    } catch {
      showToast('Failed to delete draft.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const draftColumns = [
    {
      key: 'titleDestination',
      header: 'Title & Destination',
      cellClassName: 'max-w-[300px]',
      render: (draft) => (
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium text-slate-900">
            {draft.title || 'Untitled Draft'}
          </div>
          <div className="mt-0.5 truncate text-xs text-slate-500">{draft.destination || '—'}</div>
          {draft.description ? (
            <p className="mt-0.5 truncate text-[11px] text-slate-400">{draft.description}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'alias',
      header: 'Alias',
      render: (draft) =>
        draft.alias ? (
          <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            /{draft.alias}
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'folder',
      header: 'Folder',
      render: (draft) =>
        draft.folder ? (
          <span className="inline-flex rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-700">
            {draft.folder}
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'updatedAt',
      header: 'Saved',
      render: (draft) => (
        <span className="whitespace-nowrap tabular-nums text-xs text-slate-500">
          {formatDate(draft.updatedAt, '')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (draft) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/create', { state: { prefill: draft } })}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(draft.id)}
            className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
            title="Delete draft"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <AppShell title="Drafts" subtitle="Manage and publish your in-progress drafts.">
        <div className="animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3">
            <div className="h-3 w-1/2 rounded bg-slate-200" />
          </div>
          <div className="divide-y divide-slate-200/80">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-44 rounded bg-slate-200" />
                  <div className="h-3 w-56 rounded bg-slate-200" />
                </div>
                <div className="hidden h-5 w-16 rounded-md bg-slate-200 sm:block" />
                <div className="h-7 w-28 rounded-md bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Drafts" subtitle="Manage and publish your in-progress drafts.">
      <div className="space-y-6">
        {drafts.length ? (
          <DataTable columns={draftColumns} rows={drafts} rowKey="id" />
        ) : (
          <EmptyState
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            }
            title="No drafts found"
            description="Save a draft from the link creation form to finish it later."
            action={
              <button
                type="button"
                onClick={() => navigate('/create')}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
              >
                Create link
              </button>
            }
          />
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Draft"
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        danger
        loading={isDeleting}
      >
        Are you sure you want to permanently delete this draft? This action cannot be undone.
      </ConfirmModal>
    </AppShell>
  );
}
