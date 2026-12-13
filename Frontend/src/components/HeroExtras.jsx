export const ClockIcon = () => (
  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="white" stroke="#e8e8e8" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="15" fill="#fafafa" />
      <line x1="20" y1="20" x2="13.5" y2="13" stroke="#333" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="20" y1="20" x2="27" y2="10" stroke="#333" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="20" r="2" fill="#ef4444" />
    </svg>
  </div>
);

export const QRCard = ({ size = 88 }) => (
  <div className="flex items-center justify-center rounded-xl bg-white p-2 shadow-[0_6px_18px_rgba(0,0,0,0.06)]">
    <svg width={size} height={size} viewBox="0 0 29 29" fill="none" aria-label="QR Code preview" className="block rounded-md">
      <rect width="29" height="29" fill="#ffffff" />
      <path
        fill="#0f172a"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2 2h7v7H2V2zm1.5 1.5v4h4v-4h-4zM5 5h1v1H5V5zm15-3h7v7h-7V2zm1.5 1.5v4h4v-4h-4zM23 5h1v1h-1V5zM2 20h7v7H2v-7zm1.5 1.5v4h4v-4h-4zM5 23h1v1H5v-1zm6-19h2v2h-2V4zm4 0h2v2h-2V4zm-2 3h2v2h-2V7zm4 2h2v2h-2V9zm-6 2h3v2h-3v-2zm5 2h2v2h-2v-2zm-10 0h2v2H6v-2zm-4 2h2v2H2v-2zm4 0h3v2H6v-2zm5 0h2v3h-2v-3zm4 2h2v2h-2v-2zm4-4h2v3h-2v-3zm3 2h2v2h-2v-2zm-3 4h2v2h-2v-2zm4 0h2v3h-2v-3zm-10 3h2v2h-2v-2zm4 0h3v2h-3v-2zm-2 3h2v2h-2v-2zm5 0h2v2h-2v-2zm3-1h2v3h-2v-3zm-8 3h3v2h-3v-2zm5 1h2v2h-2v-2z"
      />
    </svg>
  </div>
);
