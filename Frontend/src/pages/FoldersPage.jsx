import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getFolders, deleteFolder } from '../api/shortUrl.api.js';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';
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
  const [activeMenuId, setActiveMenuId] = useState(null);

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

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-slate-900">Your folders</h3>
            <p className="mt-1 text-sm font-medium text-slate-500">Folders stay synced with the links you picked.</p>
          </div>
          <span className="self-start rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-600 sm:self-auto">
            {folders.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {folders.length ? (
            folders.map((folder) => (
              <div
                key={folder.id}
                className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.04)] transition hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="group min-w-0 flex-1 cursor-pointer" onClick={() => setViewFolder(folder)}>
                      <div className="flex items-center gap-1.5 truncate text-lg font-bold text-slate-900 transition group-hover:text-blue-600">
                        <span>{folder.name}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-4 w-4 shrink-0 text-slate-400 opacity-0 transition group-hover:opacity-100">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                      </div>
                      <div className="mt-1 line-clamp-1 text-sm font-medium text-slate-500">
                        {folder.description || 'No description provided.'}
                      </div>
                    </div>
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === folder.id ? null : folder.id);
                        }}
                        className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="Folder actions"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                        </svg>
                      </button>
                      {activeMenuId === folder.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                          <div className="absolute right-0 z-20 mt-1.5 w-32 rounded-2xl border border-slate-100 bg-white p-1.5 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                setViewFolder(folder);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-blue-600 transition hover:bg-blue-50"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.43 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                              </svg>
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                startEdit(folder);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 20.013a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                              </svg>
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                setDeleteTarget(folder);
                                setDeleteVerifyText('');
                                setShowDeleteModal(true);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.34 6.6m-4.78 0L9 9m4.77-3.07 1.91.55c.51.15.86.61.86 1.15v.377m-15.318 0 1.353 13.622a2.25 2.25 0 0 0 2.25 2.25h9.081a2.25 2.25 0 0 0 2.25-2.25L18.735 7.697m-15.318 0 .524-5.23c.041-.41.385-.72.793-.72h6.815c.408 0 .752.31.793.72l.524 5.23m-9.25 0h12.5" />
                              </svg>
                              <span>Delete</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-600">
                      {folder.shortUrls?.length || 0} links
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-500">
                      Updated {formatDate(folder.updatedAt, 'recently')}
                    </span>
                  </div>

                  <div className="scrollbar-thin mt-5 max-h-48 space-y-2.5 overflow-y-auto rounded-xl border border-slate-100/60 bg-slate-50/20 p-1.5 pr-1">
                    {(folder.shortUrls || []).map((item) => (
                      <div
                        key={item.id}
                        className="flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-sm shadow-xs transition hover:border-slate-300 sm:px-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-bold text-slate-800">{item.shortUrl}</div>
                          <div className="mt-0.5 truncate text-xs font-medium text-slate-400">{item.originalUrl}</div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(item.shortUrl).catch(() => {});
                            showToast('Link copied to clipboard!', 'copy');
                          }}
                          className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Copy short url"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v9.375c0 .621.504 1.125 1.125 1.125h9.375c.621 0 1.125-.504 1.125-1.125V18" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    {!(folder.shortUrls || []).length ? (
                      <div className="py-4 text-center text-xs font-semibold text-slate-400">No links assigned yet.</div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-medium text-slate-500 xl:col-span-2">
              No folders yet. Click "New folder" to create one and assign any of your saved links to it.
            </div>
          )}
        </div>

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
