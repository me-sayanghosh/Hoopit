/**
 * Reusable flat hairline-divided data table for workspace link ledgers and asset lists.
 */
export default function DataTable({
  columns,
  rows,
  rowKey,
  onRowClick,
  density = 'comfortable',
  footer = null,
  className = '',
}) {
  const cellPadY = density === 'compact' ? 'py-2' : 'py-3';

  return (
    <div className={`overflow-hidden rounded-lg border border-slate-200 bg-white ${className}`}>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="min-w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-500 ${
                    column.align === 'right' ? 'text-right' : ''
                  } ${column.headerClassName || ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 bg-white">
            {rows.map((row, index) => {
              const key = typeof rowKey === 'function' ? rowKey(row, index) : row[rowKey || '_id'] || index;
              const clickable = typeof onRowClick === 'function';

              return (
                <tr
                  key={key}
                  onClick={clickable ? () => onRowClick(row) : undefined}
                  className={`transition-colors hover:bg-slate-50/80 ${clickable ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 ${cellPadY} text-sm text-slate-700 ${
                        column.align === 'right' ? 'text-right' : ''
                      } ${column.cellClassName || ''}`}
                    >
                      {column.render ? column.render(row, index) : row[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footer ? <div className="border-t border-slate-200 bg-white px-4 py-2.5">{footer}</div> : null}
    </div>
  );
}
