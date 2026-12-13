import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updateUserProfile, deleteUserProfile, logOutUser } from '../api/user.api.js';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user: profile, loading: authLoading, setUser, clearAuth } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (profile?.name) {
      setName(profile.name);
    }
  }, [profile?.name]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }
    setUpdating(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateUserProfile(name.trim());
      if (res?.user) setUser(res.user);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update profile.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (deleteConfirm !== profile?.email) {
      setError('Please type your exact email address to confirm deletion.');
      return;
    }
    setUpdating(true);
    setError('');
    try {
      await deleteUserProfile();
      clearAuth();
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to delete account.');
      setUpdating(false);
    }
  };

  const confirmLogout = async () => {
    setError('');
    setLoggingOut(true);
    try {
      await logOutUser();
      clearAuth();
      setShowLogoutModal(false);
      navigate('/', { replace: true, state: { loggedOut: true } });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to logout.');
    } finally {
      setLoggingOut(false);
    }
  };

  if (authLoading && !profile) {
    return (
      <AppShell title="Profile Settings" subtitle="Manage your personal details and account preferences.">
        <div className="max-w-2xl animate-pulse space-y-6">
          <div className="h-9 w-40 rounded-full bg-slate-200" />
          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
            <div className="h-5 w-32 rounded-lg bg-slate-200" />
            <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="h-16 w-16 rounded-full bg-slate-200 shadow-sm ring-4 ring-white" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="h-3.5 w-44 rounded bg-slate-200" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-full rounded-2xl bg-slate-200" />
              <div className="h-12 w-full rounded-2xl bg-slate-200" />
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || 'User')}&background=2563EB&color=fff`;
  const avatarUrl = profile?.avatar || fallbackAvatar;

  return (
    <AppShell title="Profile Settings" subtitle="Manage your personal details and account preferences.">
      <div className="max-w-2xl space-y-6">
        <div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4.5 py-2 text-xs font-bold text-slate-600 shadow-sm transition duration-200 hover:bg-slate-50 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.25} stroke="currentColor" className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:-translate-x-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
          <h3 className="mb-4 text-base font-extrabold text-slate-900">Personal Details</h3>

          <div className="mb-6 flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <img
              src={avatarUrl}
              alt="Profile"
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.src = fallbackAvatar;
              }}
              className="h-16 w-16 rounded-full object-cover shadow-sm ring-4 ring-white"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">{profile?.name || 'User'}</p>
              <p className="truncate text-xs font-semibold text-slate-500">{profile?.email || ''}</p>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
              <input
                type="text"
                disabled
                value={profile?.email || ''}
                className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-slate-500 outline-none"
              />
              <p className="mt-1 text-[11px] font-bold text-slate-400">Email addresses are verified and cannot be changed.</p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Your Name</label>
              <div className="relative">
                <input
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-5 pr-12 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <div className="pointer-events-none absolute right-4 top-1/2 flex -translate-y-1/2 items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4.5 w-4.5 text-slate-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                  </svg>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-xs font-bold text-rose-600">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-xs font-bold text-emerald-600">
                {success}
              </div>
            )}

            {name.trim() !== (profile?.name || '').trim() && (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-[0_2px_10px_rgba(37,99,235,0.2)] transition-all duration-200 hover:bg-blue-700 hover:shadow-[0_4px_14px_rgba(37,99,235,0.3)] disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
          <h3 className="mb-2 text-base font-extrabold text-slate-900">Session Control</h3>
          <p className="mb-4 text-xs font-semibold leading-relaxed text-slate-500">
            Sign out of your active session on this device. You will need to log back in to access your shortened links and folders.
          </p>

          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="group flex items-center gap-2.5 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(15,23,42,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-[0_6px_18px_rgba(15,23,42,0.18)] active:scale-[0.97]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-4.5 w-4.5 text-slate-300 transition-transform group-hover:translate-x-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Logout
          </button>
        </div>

        <div className="rounded-3xl border border-rose-100 bg-rose-50/20 p-6 shadow-[0_4px_24px_rgba(244,63,94,0.01)]">
          <h3 className="mb-2 text-base font-extrabold text-rose-700">Danger Zone</h3>
          <p className="mb-4 text-xs font-semibold leading-relaxed text-slate-500">
            Permanently delete your Hoopit profile and all associated data including shortened links, click analytics, drafts, and folders. This action is irreversible.
          </p>

          <button
            type="button"
            onClick={() => {
              setError('');
              setDeleteConfirm('');
              setShowDeleteModal(true);
            }}
            className="rounded-full bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-[0_2px_10px_rgba(225,29,72,0.25)] transition hover:bg-rose-700"
          >
            Delete Account
          </button>
        </div>
      </div>

      <ConfirmModal
        open={showDeleteModal}
        title="Delete Permanently"
        confirmLabel="Permanently Delete"
        danger
        loading={updating}
        disabled={deleteConfirm !== profile?.email}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      >
        <p className="mb-4 text-xs font-semibold leading-relaxed text-slate-500">
          To confirm deletion, please enter your email address (<strong className="text-slate-700">{profile?.email}</strong>) below:
        </p>
        <input
          type="text"
          placeholder={profile?.email}
          value={deleteConfirm}
          onChange={(e) => setDeleteConfirm(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
        />
      </ConfirmModal>

      <ConfirmModal
        open={showLogoutModal}
        title="Confirm Logout"
        confirmLabel="Logout"
        danger
        loading={loggingOut}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={confirmLogout}
      >
        Are you sure you want to log out of your HoopIt account?
      </ConfirmModal>
    </AppShell>
  );
}
