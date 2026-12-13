import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getFolders, deleteFolder } from '../api/shortUrl.api.js';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../hooks/useToast.js';
import { formatDate } from '../utils/formatters.js';

export default function FoldersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [folders, setFolders] = useState([]);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteVerifyText, setDeleteVerifyText] = useState('');
  const [viewFolder, setViewFolder] = useState(null);
  const [folderSearch, setFolderSearch] = useState('');

  useEffect(() => {
    let mounted = true;
    getFolders()
      .then((foldersRes) => {
        if (mounted) setFolders(foldersRes || []);
      })
      .catch((err) => {
        if (mounted) setError(err?.message || 'Unable to load folders.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const refresh = async () => {
    try {
      const foldersRes = await getFolders();
      setFolders(foldersRes || []);
    } catch (err) {
      setError(err?.message || 'Failed to refresh data.');
    }
  };

  const startEdit = (folder) => {
    navigate('/folders/new', { state: { folder } });
  };

  const folderColumns = [
    {
      key: 'name',
      header: 'Folder',
      render: (folder) => (
        <button
          type="button"
          onClick={() => setViewFolder(folder)}
          className="group inline-flex items-center gap-2 text-left font-medium text-slate-900 transition-colors hover:text-blue-600"
        >
          <span className="truncate">{folder.name}</span>
        </button>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      cellClassName: 'max-w-[320px]',
      render: (folder) => (
        <span className="block truncate text-xs text-slate-500">
          {folder.description || 'No description provided.'}
        </span>
      ),
    },
    {
      key: 'links',
      header: 'Links',
      align: 'right',
      render: (folder) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 tabular-nums text-xs font-medium text-slate-700">
          {folder.shortUrls?.length || 0}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      render: (folder) => (
        <span className="whitespace-nowrap tabular-nums text-xs text-slate-500">
          {formatDate(folder.updatedAt, 'recently')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (folder) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setViewFolder(folder)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            View
          </button>
          <button
            type="button"
            onClick={() => startEdit(folder)}
            className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(folder);
              setDeleteVerifyText('');
              setShowDeleteModal(true);
            }}
            className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (location.state?.folderCreated) {
      showToast('Folder created successfully.', 'folder');
      navigate('/folders', { replace: true, state: {} });
    } else if (location.state?.folderUpdated) {
      showToast('Folder updated successfully.', 'folder');
      navigate('/folders', { replace: true, state: {} });
    }
  }, [location.state, navigate, showToast]);

  if (loading) {
    return (
      <AppShell
        title="Folders"
        subtitle="Organize your short links into folders."
        rightSlot={
          <div className="flex animate-pulse flex-wrap items-center gap-2">
            <div className="h-9 w-32 rounded-full bg-slate-200" />
            <div className="h-9 w-28 rounded-full bg-slate-200" />
          </div>
        }
      >
        <div className="animate-pulse space-y-6">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-2 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="h-5 w-32 rounded bg-slate-200" />
              <div className="h-4 w-72 rounded bg-slate-200" />
            </div>
            <div className="h-6 w-20 rounded-full bg-slate-200" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.04)] sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-5 w-36 rounded bg-slate-200" />
                    <div className="h-4 w-5/6 rounded bg-slate-200" />
                  </div>
                  <div className="h-8 w-8 shrink-0 rounded-full bg-slate-200" />
                </div>
                <div className="flex gap-2">
                  <div className="h-5.5 w-16 rounded-full bg-slate-200" />
                  <div className="h-5.5 w-24 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Folders"
      subtitle="Organize your short links into folders."
      rightSlot={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 sm:text-sm"
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/folders/new')}
            className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-[0_4px_20px_rgba(37,99,235,0.3)] transition hover:bg-blue-700 active:scale-95 sm:text-sm"
          >
            New Folder +
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900">All folders</h3>
            <p className="text-xs text-slate-500">Folders stay synced with the links assigned to them.</p>
          </div>
          <span className="self-start tabular-nums text-xs font-medium text-slate-500 sm:self-auto">
            {folders.length} {folders.length === 1 ? 'folder' : 'folders'}
          </span>
        </div>

        {folders.length ? (
          <DataTable columns={folderColumns} rows={folders} rowKey="id" />
        ) : (
          <EmptyState
            title="No folders yet"
            description="Create a folder to organize and group related short links."
            action={
              <button
                type="button"
                onClick={() => navigate('/folders/new')}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
              >
                New Folder
              </button>
            }
          />
        )}

        <ConfirmModal
          open={Boolean(showDeleteModal && deleteTarget)}
          title="Delete folder"
          onCancel={() => setShowDeleteModal(false)}
          loading={isDeleting}
          onConfirm={async () => {
            try {
              if ((deleteVerifyText || '').trim() !== (deleteTarget.name || '').trim()) {
                showToast('Please type the exact folder name to confirm deletion.', 'error');
                return;
              }
              setIsDeleting(true);
              await deleteFolder(deleteTarget.id);
              await refresh();
              setShowDeleteModal(false);
              showToast('Folder deleted successfully.', 'delete');
            } catch (err) {
              showToast(err?.message || 'Failed to delete folder.', 'error');
            } finally {
              setIsDeleting(false);
            }
          }}
          confirmLabel="Delete"
          danger
          disabled={!deleteVerifyText || deleteVerifyText.trim() !== (deleteTarget?.name || '').trim()}
        >
          <div className="mb-4 text-sm font-medium text-slate-600">
            Deleting <strong className="font-bold text-slate-900">{deleteTarget?.name}</strong> will unassign its{' '}
            {deleteTarget?.shortUrls?.length || 0} links. This cannot be undone.
          </div>
          <input
            disabled={isDeleting}
            value={deleteVerifyText}
            onChange={(e) => setDeleteVerifyText(e.target.value)}
            className="w-full rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Type the full folder name to confirm"
          />
        </ConfirmModal>

        {viewFolder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
            <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.15)]">
              <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50/20 p-4 sm:p-6">
                <div className="min-w-0 pr-4">
                  <h3 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">{viewFolder.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs font-medium text-slate-500 sm:text-sm">
                    {viewFolder.description || 'No description provided.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setViewFolder(null);
                    setFolderSearch('');
                  }}
                  className="shrink-0 rounded-full bg-slate-100 p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/45 px-4 py-3 sm:px-6 sm:py-4">
                <div className="relative min-w-[160px] flex-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" />
                  </svg>
                  <input
                    value={folderSearch}
                    onChange={(e) => setFolderSearch(e.target.value)}
                    placeholder="Search links..."
                    className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-semibold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const allLinks = (viewFolder.shortUrls || []).map((u) => u.shortUrl).join('\n');
                    navigator.clipboard?.writeText(allLinks).catch(() => {});
                    showToast('All short links copied to clipboard!', 'copy');
                  }}
                  className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-800"
                >
                  Copy all links
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/10 p-4 sm:p-6">
                {(viewFolder.shortUrls || [])
                  .filter(
                    (item) =>
                      item.shortUrl.toLowerCase().includes(folderSearch.toLowerCase()) ||
                      item.originalUrl.toLowerCase().includes(folderSearch.toLowerCase())
                  )
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 transition hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <a href={item.shortUrl} target="_blank" rel="noreferrer" className="block truncate text-sm font-bold text-slate-900 transition hover:text-blue-600">
                          {item.shortUrl}
                        </a>
                        <div className="mt-0.5 truncate text-xs font-medium text-slate-400">↳ {item.originalUrl}</div>
                      </div>
                      <div className="flex shrink-0 items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(item.shortUrl).catch(() => {});
                            showToast('Link copied to clipboard!', 'copy');
                          }}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-xs transition hover:bg-slate-50"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setViewFolder(null);
                            navigate(`/analytics/${item.shortUrl.split('/').pop() || ''}`);
                          }}
                          className="rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-[#2563EB] transition hover:bg-blue-100"
                        >
                          Stats
                        </button>
                      </div>
                    </div>
                  ))}
                {!(viewFolder.shortUrls || []).length && (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-xs font-semibold text-slate-400">
                    This folder has no links assigned yet.
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/25 p-4 sm:p-6">
                <span className="text-xs font-bold text-slate-400">Total: {(viewFolder.shortUrls || []).length} links</span>
                <button
                  type="button"
                  onClick={() => {
                    setViewFolder(null);
                    startEdit(viewFolder);
                  }}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-black"
                >
                  Edit Folder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
