export default function ConfirmModal({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  danger = false,
  disabled = false,
  loading = false,
  maxWidth = 'max-w-md',
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
    >
      <div className={`w-full ${maxWidth} overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl`}>
        <div className="border-b border-slate-100 px-6 py-5">
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        </div>
        <div className="p-6 text-sm font-medium leading-relaxed text-slate-600">{children}</div>
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-full border border-slate-200/80 bg-white px-5 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={disabled || loading}
            onClick={onConfirm}
            className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white transition disabled:opacity-50 ${
              danger
                ? 'bg-rose-600 shadow-[0_4px_12px_rgba(225,29,72,0.25)] hover:bg-rose-700'
                : 'bg-[#2563EB] shadow-[0_4px_12px_rgba(37,99,235,0.25)] hover:bg-[#1d4ed8]'
            }`}
          >
            {loading && (
              <svg className="h-4 w-4 shrink-0 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            )}
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
