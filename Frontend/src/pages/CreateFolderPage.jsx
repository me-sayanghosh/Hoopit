import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { createFolder, getMyShortUrls, updateFolder } from '../api/shortUrl.api.js';

export default function CreateFolderPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingFolder = location.state?.folder || null;
  const returnTo = location.state?.returnTo || '/folders';
  const formState = location.state?.formState || null;
  const quickMode = Boolean(formState || location.state?.quick) && !editingFolder;

  const [saving, setSaving] = useState(false);
  const [urls, setUrls] = useState([]);
  const [filterTerm, setFilterTerm] = useState('');
  const [name, setName] = useState(editingFolder?.name || '');
  const [description, setDescription] = useState(editingFolder?.description || '');
  const [selectedIds, setSelectedIds] = useState(editingFolder?.shortUrlIds || []);
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    if (quickMode) return;
    let mounted = true;
    getMyShortUrls()
      .then((urlsRes) => {
        if (mounted) setUrls(urlsRes?.urls || []);
      })
      .catch((err) => {
        if (mounted) setError(err?.message || 'Unable to load.');
      });
    return () => {
      mounted = false;
    };
  }, [quickMode]);

  useEffect(() => {
    if (nameRef.current) {
      nameRef.current.focus();
      nameRef.current.select();
    }
  }, []);

  const filteredUrls = useMemo(() => {
    const q = String(filterTerm || '').trim().toLowerCase();
    if (!q) return urls;
    return urls.filter(
      (u) => (u.shortUrl || '').toLowerCase().includes(q) || (u.originalUrl || '').toLowerCase().includes(q)
    );
  }, [urls, filterTerm]);

  const toggleSelection = (urlId) => {
    setSelectedIds((current) =>
      current.includes(urlId) ? current.filter((item) => item !== urlId) : [...current, urlId]
    );
  };

  const selectAllVisible = () => {
    const ids = filteredUrls.map((u) => u.id);
    setSelectedIds((current) => Array.from(new Set([...current, ...ids])));
  };

  const clearSelection = () => setSelectedIds([]);

  const handleCancel = () => {
    navigate(returnTo, { state: formState ? { prefill: formState } : {} });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Folder name is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (quickMode) {
        await createFolder({ name: trimmedName });
        navigate(returnTo, {
          state: {
            folderCreated: true,
            newFolderName: trimmedName,
            ...(formState ? { prefill: formState } : {}),
          },
        });
      } else {
        const payload = { name: trimmedName, description, shortUrlIds: selectedIds };
        if (editingFolder) {
          await updateFolder(editingFolder.id, payload);
          navigate(returnTo, { state: { folderUpdated: true } });
        } else {
          await createFolder(payload);
          navigate(returnTo, { state: { folderCreated: true } });
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save folder.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title={editingFolder ? 'Edit Folder' : 'Create Folder'}
      subtitle={
        quickMode
          ? 'Add a new folder to organize your short links.'
          : editingFolder
          ? 'Update folder name, description, and link tags.'
          : 'Group your existing short links into a folder.'
      }
      rightSlot={
        quickMode ? (
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
        ) : null
      }
    >
      <div className={quickMode ? 'max-w-lg' : 'w-full'}>
        <div className={quickMode ? '' : 'grid gap-6 lg:grid-cols-[450px_1fr]'}>
          <div>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col rounded-lg border border-slate-200 bg-white p-5"
            >
              {!quickMode && (
                <div className="mb-4 border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900">
                  {editingFolder ? 'Update Folder Details' : 'New Folder'}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Folder Name
                  </label>
                  <input
                    ref={nameRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Marketing, Social, Launch"
                    className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors ${
                      error ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 bg-white focus:border-slate-400'
                    }`}
                  />
                </div>

                {!quickMode && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700">
                        Description
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="What lives in this folder?"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-slate-400"
                      />
                    </div>

                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-3.5">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Selected Links</div>
                      <div className="mt-1 tabular-nums text-xs font-semibold text-blue-600">{selectedIds.length} selected</div>
                      <div className="scrollbar-thin mt-3 max-h-48 divide-y divide-slate-200/70 overflow-y-auto rounded-md border border-slate-200 bg-white">
                        {urls
                          .filter((u) => selectedIds.includes(u.id))
                          .slice(0, 6)
                          .map((u) => (
                            <div
                              key={u.id}
                              className="truncate px-3 py-2 text-xs font-medium text-slate-700"
                            >
                              {u.shortUrl.replace(/^https?:\/\//, '')} <span className="font-normal text-slate-400">— {u.originalUrl}</span>
                            </div>
                          ))}
                        {selectedIds.length > 6 ? (
                          <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">+ {selectedIds.length - 6} more links</div>
                        ) : null}
                      </div>
                    </div>
                  </>
                )}

                {error ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  disabled={saving || (quickMode && !name.trim())}
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-50"
                >
                  {saving ? 'Saving…' : editingFolder ? 'Update Folder' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>

          {!quickMode && (
            <div>
              <div className="flex h-130 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">All Short Links</div>
                    <div className="mt-0.5 text-xs text-slate-500">Pick links to group into this folder</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      value={filterTerm}
                      onChange={(e) => setFilterTerm(e.target.value)}
                      placeholder="Search links..."
                      className="h-8 w-36 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none transition-colors focus:border-slate-400 sm:w-44"
                    />
                    <button
                      type="button"
                      onClick={selectAllVisible}
                      className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="scrollbar-thin flex-1 divide-y divide-slate-100 overflow-y-auto">
                  {filteredUrls.length ? (
                    filteredUrls.map((item) => {
                      const isChecked = selectedIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex cursor-pointer items-start gap-3 px-5 py-3 text-sm transition-colors ${
                            isChecked ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelection(item.id)}
                            className="mt-0.5 shrink-0 rounded text-blue-600 focus:ring-blue-500"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-medium text-slate-900">
                              {item.shortUrl.replace(/^https?:\/\//, '')}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-slate-400">{item.originalUrl}</div>
                            {item.folder ? (
                              <div className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                Current: {item.folder}
                              </div>
                            ) : null}
                          </div>
                        </label>
                      );
                    })
                  ) : (
                    <div className="m-5 rounded-lg border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                      No links found matching filter.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
