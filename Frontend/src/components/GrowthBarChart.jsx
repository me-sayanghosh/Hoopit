import { useRef, useState, useEffect } from 'react';

function formatNumber(v) {
  try {
    return new Intl.NumberFormat('en-US').format(v);
  } catch {
    return String(v);
  }
}

function getCalendarWeekKey(item) {
  const dateStr = item?.date || item?.id;
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return null;
  const day = date.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diffToMonday);
  return date.toISOString().slice(0, 10);
}

function groupByCalendarWeek(series) {
  const groups = new Map();

  series.forEach((item, index) => {
    const weekKey = getCalendarWeekKey(item) || `bucket-${Math.floor(index / 7)}`;
    const value = item.value ?? item.v ?? item.y ?? 0;
    const existing = groups.get(weekKey);
    if (!existing) {
      groups.set(weekKey, {
        id: `${weekKey}-w`,
        firstLabel: item.label,
        lastLabel: item.label,
        value,
      });
    } else {
      existing.lastLabel = item.label;
      existing.value += value;
    }
  });

  return [...groups.values()].map((group) => ({
    id: group.id,
    label: group.firstLabel !== group.lastLabel ? `${group.firstLabel} - ${group.lastLabel}` : group.firstLabel,
    value: group.value,
  }));
}

export default function GrowthBarChart({ series = [], width = 760, height = 220 }) {
  const [mode, setMode] = useState('week');
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const [tooltipStyle, setTooltipStyle] = useState({ left: 0, top: 0, visible: false });

  const padding = { left: 28, right: 28, top: 20, bottom: 32 };
  const usableWidth = width - padding.left - padding.right;
  const usableHeight = height - padding.top - padding.bottom;

  const display = mode === 'week' && series.length > 1 ? groupByCalendarWeek(series) : series;
  const max = Math.max(...display.map((s) => s.value), 1);

  useEffect(() => {
    if (hover === null) setTooltipStyle((t) => ({ ...t, visible: false }));
  }, [hover]);

  const onEnter = (idx) => {
    if (!ref.current) return;
    setHover(idx);
    const bbox = ref.current.getBoundingClientRect();
    const step = usableWidth / Math.max(display.length, 1);
    const x = padding.left + step * idx + step / 2;
    const left = Math.max(8, bbox.left + x - 48);
    const top = bbox.top + padding.top + usableHeight - (display[idx].value / max) * usableHeight - 48;
    setTooltipStyle({ left, top, visible: true });
  };

  const step = usableWidth / Math.max(display.length, 1);
  const barW = Math.max(12, Math.min(48, step * 0.7));

  return (
    <div className="relative" ref={ref} style={{ width: '100%', maxWidth: width }}>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-700">Activity</div>
        <div className="inline-flex gap-2 rounded-md bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setMode('day')}
            className={`px-2 py-1 text-xs ${mode === 'day' ? 'rounded bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Day
          </button>
          <button
            type="button"
            onClick={() => setMode('week')}
            className={`px-2 py-1 text-xs ${mode === 'week' ? 'rounded bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Week
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        {[0.25, 0.5, 0.75, 1].map((r) => {
          const y = padding.top + usableHeight * (1 - r);
          return <line key={r} x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke="#e6eef8" strokeDasharray="4 6" />;
        })}

        {display.map((item, idx) => {
          const x = padding.left + step * idx + step / 2;
          const h = (item.value / max) * usableHeight;
          const y = padding.top + usableHeight - h;

          return (
            <g key={item.id} transform={`translate(${x - barW / 2},0)`}>
              <rect
                x={0}
                y={y}
                width={barW}
                height={h}
                rx={6}
                fill={idx % 2 === 0 ? '#2563eb' : '#60a5fa'}
                onMouseEnter={() => onEnter(idx)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: 'pointer' }}
              />
              <text x={barW / 2} y={height - 8} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {tooltipStyle.visible && hover != null && display[hover] ? (
        <div style={{ position: 'fixed', left: tooltipStyle.left, top: tooltipStyle.top, zIndex: 60 }}>
          <div className="rounded-md bg-[#0f172a] px-3 py-2 text-sm text-white shadow-lg">
            <div className="text-xs text-slate-200">{display[hover].label}</div>
            <div className="font-semibold">{formatNumber(display[hover].value)}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
