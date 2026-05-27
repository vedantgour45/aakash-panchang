import { clsx } from 'clsx';
import { Star } from 'lucide-react';

export interface DayMeta {
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  festivals: string[];
}

export interface StandardCellProps {
  day: number | null;
  isToday?: boolean;
  isSelected?: boolean;
  meta?: DayMeta;
  onClick?: () => void;
}

const moonGlyphForTithi = (tithi: string): string => {
  if (!tithi) return '';
  if (tithi === 'Purnima') return '●';
  if (tithi === 'Amavasya') return '○';
  if (tithi.startsWith('Pratipada')) return '◐';
  if (tithi.startsWith('Ashtami'))   return '◑';
  if (tithi.startsWith('Ekadashi'))  return '◓';
  return '';
};

export const StandardCell = ({
  day,
  isToday = false,
  isSelected = false,
  meta,
  onClick,
}: StandardCellProps) => {
  if (!day) {
    return <div className="opacity-0 pointer-events-none" />;
  }

  const hasFestival = (meta?.festivals?.length ?? 0) > 0;
  const isPurnima = meta?.tithi === 'Purnima';
  const isAmavasya = meta?.tithi === 'Amavasya';
  const isEkadashi = meta?.tithi?.startsWith('Ekadashi');

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${day}${meta?.tithi ? `, ${meta.tithi}` : ''}${hasFestival ? ', festival' : ''}`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
      className={clsx(
        'h-full w-full relative flex flex-col p-1.5 cursor-pointer transition-all duration-150 rounded-lg group overflow-hidden border',
        isToday
          ? 'border-[var(--accent-gold)] bg-[color-mix(in_srgb,var(--accent-gold)_14%,transparent)]'
          : isSelected
          ? 'border-[var(--accent-gold)] bg-[color-mix(in_srgb,var(--accent-gold)_8%,var(--surface-1))]'
          // brighter resting state for better day visibility
          : 'border-[var(--border-default)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] hover:border-[var(--accent-gold)] hover:-translate-y-px hover:shadow-[var(--shadow-md)]',
        isSelected && 'ring-2 ring-[var(--accent-gold)] ring-offset-1 ring-offset-[var(--bg-body)]',
      )}
    >
      <div className="flex items-start justify-between leading-none">
        <span
          className={clsx(
            'text-sm font-display font-semibold leading-none',
            isToday ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]',
          )}
        >
          {day}
        </span>
        {hasFestival && (
          <Star size={11} style={{ color: 'var(--accent-gold)' }} fill="var(--accent-gold)" aria-label="Festival" />
        )}
      </div>

      {meta?.nakshatra && (
        <span className="mt-1 text-[9px] font-data text-[var(--text-tertiary)] truncate leading-none opacity-0 sm:opacity-100">
          {meta.nakshatra}
        </span>
      )}

      <div className="mt-auto flex items-end justify-between gap-1 min-h-[12px]">
        {meta && (
          <span
            className="text-[9px] font-data uppercase tracking-wider truncate max-w-full leading-none font-medium"
            style={{
              color: isPurnima
                ? 'var(--color-purnima)'
                : isAmavasya
                ? 'var(--text-secondary)'
                : isEkadashi
                ? 'var(--color-ekadashi)'
                : 'var(--text-secondary)',
            }}
          >
            {meta.tithi}
          </span>
        )}
        {meta && moonGlyphForTithi(meta.tithi) && (
          <span className="text-[11px] leading-none shrink-0" style={{ color: 'var(--accent-gold)' }}>
            {moonGlyphForTithi(meta.tithi)}
          </span>
        )}
      </div>
    </div>
  );
};
