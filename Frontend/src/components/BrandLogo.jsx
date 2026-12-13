export default function BrandLogo({ size = 'md', className = '' }) {
  const iconBox = size === 'sm' ? 'h-5 w-5 rounded' : 'h-6 w-6 rounded-md';
  const dotClass = size === 'sm' ? 'h-1.5 w-1.5 rounded-[1.5px]' : 'h-1.5 w-1.5 rounded-[1.5px]';
  const textClass = size === 'sm' ? 'text-sm' : 'text-[15px]';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${iconBox} flex shrink-0 flex-wrap items-center justify-center gap-[2px] bg-[#111] p-1`}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`${dotClass} ${i < 2 ? 'bg-[#2563EB]' : 'bg-white/90'}`}
          />
        ))}
      </div>
      <span className={`${textClass} font-bold tracking-[-0.3px] text-slate-900`}>HoopIt</span>
    </div>
  );
}
