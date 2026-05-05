import { clsx } from 'clsx';
import { Star } from 'lucide-react';
import { Tooltip } from '../ui/Tooltip';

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

  const tooltipContent = meta ? (
    <div className="text-xs space-y-1">
      <div><span className="text-[var(--text-secondary)]">Tithi:</span> <span className="text-[var(--text-primary)]">{meta.tithi}</span></div>
      <div><span className="text-[var(--text-secondary)]">Nakshatra:</span> <span className="text-[var(--text-primary)]">{meta.nakshatra}</span></div>
      <div><span className="text-[var(--text-secondary)]">Yoga:</span> <span className="text-[var(--text-primary)]">{meta.yoga}</span></div>
      {meta.festivals.length > 0 && (
        <div className="pt-1 mt-1 border-t border-[var(--border-default)]">
          {meta.festivals.map((f, i) => (
            <div key={i} className="text-[var(--accent-gold)]">{f}</div>
          ))}
        </div>
      )}
    </div>
  ) : null;

  const cell = (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(); }}
      className={clsx(
        'h-full w-full relative flex flex-col p-1.5 cursor-pointer transition-all duration-150 rounded-md group overflow-hidden border',
        isToday
          ? 'border-[var(--accent-gold)] bg-[color-mix(in_srgb,var(--accent-gold)_10%,transparent)]'
          : 'border-[var(--border-default)]',
        isSelected
          ? 'ring-2 ring-[var(--accent-gold)] ring-offset-1 ring-offset-[var(--bg-body)]'
          : 'bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] hover:border-[var(--border-strong)]',
      )}
    >
      <div className="flex items-start justify-between leading-none">
        <span
          className={clsx(
            'text-sm font-display leading-none',
            isToday ? 'text-[var(--accent-gold)] font-bold' : 'text-[var(--text-primary)]',
          )}
        >
          {day}
        </span>
        {hasFestival && (
          <Star size={10} style={{ color: 'var(--accent-gold)' }} aria-label="Festival" />
        )}
      </div>

      <div className="mt-auto flex items-end justify-between min-h-[12px]">
        {meta && (
          <span
            className="text-[9px] font-data uppercase tracking-wider truncate max-w-full leading-none"
            style={{
              color: isPurnima
                ? 'var(--color-purnima)'
                : isAmavasya
                ? 'var(--text-secondary)'
                : isEkadashi
                ? 'var(--color-ekadashi)'
                : 'var(--text-tertiary)',
            }}
          >
            {meta.tithi}
          </span>
        )}
        {meta && moonGlyphForTithi(meta.tithi) && (
          <span className="text-[10px] leading-none" style={{ color: 'var(--accent-gold)' }}>{moonGlyphForTithi(meta.tithi)}</span>
        )}
      </div>
    </div>
  );

  if (!tooltipContent) return cell;

  return <Tooltip content={tooltipContent}>{cell}</Tooltip>;
};
