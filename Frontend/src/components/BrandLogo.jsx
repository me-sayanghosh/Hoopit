export default function BrandLogo({ size = 'md', className = '' }) {
  const iconBox = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textClass = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${iconBox} shrink-0 rounded-lg bg-[#111] flex items-center justify-center gap-[3px] flex-wrap p-1.5`}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-[2px] ${i < 2 ? 'bg-[#2563EB]' : 'bg-white/90'}`}
          />
        ))}
      </div>
      <span className={`${textClass} font-bold tracking-[-0.3px] text-slate-900`}>HoopIt</span>
    </div>
  );
}
