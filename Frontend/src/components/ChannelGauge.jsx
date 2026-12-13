const SEGMENT_COLORS = ['#7c3aed', '#60a5fa', '#fca5a5', '#c7f9f1'];

export default function ChannelGauge({
  data = [],
  title = 'Traffic Share',
  subtitle = 'Distribution across top segments',
  metricLabel = 'Leading segment',
}) {
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0) || 1;
  const primary = data[0];
  const primaryPct = total ? Math.round(((primary?.value || 0) / total) * 100) : 0;

  const segments = data.map((item, idx) => ({
    ...item,
    color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
    pct: total ? item.value / total : 0,
  }));

  const size = 220;
  const r = 90;
  const cx = size / 2;
  const cy = size / 2 + 10;

  const { arcs } = segments.reduce(
    (acc, segment) => {
      const angle = segment.pct * 180;
      acc.arcs.push({ start: acc.cursor, end: acc.cursor + angle, color: segment.color });
      acc.cursor += angle;
      return acc;
    },
    { cursor: -180, arcs: [] }
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="shrink-0" style={{ width: 200 }}>
          <svg viewBox={`0 0 ${size} ${size / 1.4}`} className="w-full">
            {arcs.map((arc, idx) => {
              const startRad = (arc.start * Math.PI) / 180;
              const endRad = (arc.end * Math.PI) / 180;
              const x1 = cx + r * Math.cos(startRad);
              const y1 = cy + r * Math.sin(startRad);
              const x2 = cx + r * Math.cos(endRad);
              const y2 = cy + r * Math.sin(endRad);
              const large = arc.end - arc.start > 180 ? 1 : 0;
              const d = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
              return <path key={idx} d={d} stroke={arc.color} strokeWidth={24} fill="none" strokeLinecap="round" />;
            })}
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <div className="tabular-nums text-3xl font-semibold tracking-tight text-slate-900">{primaryPct}%</div>
          <div className="mt-0.5 truncate text-xs text-slate-500">{primary?.label ? `${primary.label} (${metricLabel})` : metricLabel}</div>
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {segments.map((segment) => (
              <div key={segment.label} className="flex items-center gap-2.5 py-1.5">
                <div className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: segment.color }} />
                <div className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700">{segment.label}</div>
                <div className="tabular-nums text-xs font-medium text-slate-900">
                  {segment.pct ? `${Math.round(segment.pct * 100)}%` : '0%'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
