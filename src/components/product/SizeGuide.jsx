import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { HOW_TO_MEASURE, toCm } from '@/features/catalog/sizeCharts';
import { cn } from '@/utils/cn';

/** Dress-form outline with the four measuring lines. */
function MeasureFigure() {
  const lines = [
    { y: 44, x1: 36, x2: 124, label: 'Shoulder' },
    { y: 76, x1: 42, x2: 118, label: 'Bust' },
    { y: 112, x1: 49, x2: 111, label: 'Waist' },
    { y: 156, x1: 47, x2: 113, label: 'Hip' },
  ];
  return (
    <svg viewBox="0 0 190 230" className="h-56 w-auto shrink-0" aria-hidden="true">
      <path
        d="M72 14 Q80 8 88 14 L88 30 Q110 34 124 44 L120 70 Q116 86 112 100 Q104 118 108 134 Q120 160 120 186 L40 186 Q40 160 52 134 Q56 118 48 100 Q44 86 40 70 L36 44 Q50 34 72 30 Z"
        fill="var(--color-cream-dark)"
        stroke="var(--color-ink)"
        strokeWidth="1.2"
      />
      <path d="M80 186 V214 M62 216 H98" stroke="var(--color-ink)" strokeWidth="1.2" fill="none" />
      {lines.map((line) => (
        <g key={line.label}>
          <line
            x1={line.x1}
            x2={line.x2}
            y1={line.y}
            y2={line.y}
            stroke="var(--color-gold)"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          <text
            x={line.x2 + 6}
            y={line.y + 4}
            fontSize="10"
            letterSpacing="1"
            fill="var(--color-gold-dark)"
            className="uppercase"
          >
            {line.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function UnitToggle({ unit, onChange }) {
  return (
    <div
      role="radiogroup"
      aria-label="Units"
      className="inline-flex rounded-full border border-line p-0.5"
    >
      {['in', 'cm'].map((value) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={unit === value}
          onClick={() => onChange(value)}
          className={cn(
            'h-8 rounded-full px-4 text-xs font-medium tracking-wide transition-colors',
            unit === value ? 'bg-primary text-cream' : 'text-muted hover:text-ink',
          )}
        >
          {value === 'in' ? 'Inches' : 'Cm'}
        </button>
      ))}
    </div>
  );
}

function ChartTable({ table, unit }) {
  return (
    <div>
      <h3 className="mb-3 font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase">
        {table.title}
      </h3>
      <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[28rem] border-collapse text-center text-sm">
          <thead>
            <tr className="bg-primary text-[11px] tracking-wide text-cream">
              <th scope="col" className="px-3 py-2.5 font-medium">
                Size
              </th>
              {table.columns.map((column) => (
                <th key={column} scope="col" className="px-3 py-2.5 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map(([size, ...values]) => (
              <tr key={size} className="border-b border-line even:bg-cream/60">
                <th scope="row" className="px-3 py-2.5 font-medium text-ink">
                  {size}
                </th>
                {values.map((value, i) => (
                  <td key={table.columns[i]} className="px-3 py-2.5 text-muted">
                    {unit === 'in' ? value : toCm(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Size chart for the product's garment type, with an inches/cm switch,
 * a "how to measure" guide and the model's size for reference.
 */
export function SizeGuide({ open, onOpenChange, chart, model }) {
  const [unit, setUnit] = useState('in');
  if (!chart) return null;
  const hasTables = chart.tables.length > 0;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Size guide"
      description={
        hasTables ? 'Garment measurements. Compare with a similar piece you own.' : undefined
      }
      className="max-w-2xl"
    >
      <div className="space-y-8">
        {chart.note && <p className="text-sm leading-relaxed text-muted">{chart.note}</p>}

        {hasTables && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <UnitToggle unit={unit} onChange={setUnit} />
              {model && (
                <p className="text-xs text-muted">
                  Model is {model.height}, wearing size{' '}
                  <span className="font-medium text-ink">{model.size}</span>
                </p>
              )}
            </div>
            {chart.tables.map((table) => (
              <ChartTable key={table.title} table={table} unit={unit} />
            ))}
          </>
        )}

        <div className="flex flex-col items-center gap-6 border-t border-line pt-8 sm:flex-row sm:items-start">
          <MeasureFigure />
          <div>
            <h3 className="mb-3 font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase">
              How to measure
            </h3>
            <dl className="space-y-2.5 text-sm">
              {HOW_TO_MEASURE.map((item) => (
                <div key={item.label}>
                  <dt className="inline font-medium text-ink">{item.label}: </dt>
                  <dd className="inline text-muted">{item.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Between two sizes? Choose the larger one for a relaxed fit, or message us on WhatsApp
              and we&apos;ll help you pick.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
