import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import CreateLinkForm from '../components/CreateLinkForm.jsx';

export default function CreateShortUrlPage() {
  const navigate = useNavigate();

  return (
    <AppShell
      title="Create Link"
      subtitle="Configure and design a brand-new short link."
      rightSlot={
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Cancel
        </button>
      }
    >
      <div className="max-w-2xl">
        <CreateLinkForm />
      </div>
    </AppShell>
  );
}
