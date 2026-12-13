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
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Cancel
        </button>
      }
    >
      <div className="max-w-3xl">
        <CreateLinkForm />
      </div>
    </AppShell>
  );
}
