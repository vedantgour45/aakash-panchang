import { cn } from '../../lib/utils';
import type { FestivalCategory } from '../../types/festival';

const CATEGORY_TO_COLOR: Record<FestivalCategory | 'other', { bg: string; text: string; border: string }> = {
  hindu:        { bg: 'bg-[color-mix(in_srgb,var(--color-cat-hindu)_15%,transparent)]',     text: 'text-[var(--color-cat-hindu)]',     border: 'border-[color-mix(in_srgb,var(--color-cat-hindu)_35%,transparent)]' },
  islamic:      { bg: 'bg-[color-mix(in_srgb,var(--color-cat-islamic)_15%,transparent)]',   text: 'text-[var(--color-cat-islamic)]',   border: 'border-[color-mix(in_srgb,var(--color-cat-islamic)_35%,transparent)]' },
  christian:    { bg: 'bg-[color-mix(in_srgb,var(--color-cat-christian)_15%,transparent)]', text: 'text-[var(--color-cat-christian)]', border: 'border-[color-mix(in_srgb,var(--color-cat-christian)_35%,transparent)]' },
  sikh:         { bg: 'bg-[color-mix(in_srgb,var(--color-cat-sikh)_15%,transparent)]',      text: 'text-[var(--color-cat-sikh)]',      border: 'border-[color-mix(in_srgb,var(--color-cat-sikh)_35%,transparent)]' },
  national:     { bg: 'bg-[color-mix(in_srgb,var(--color-cat-national)_15%,transparent)]',  text: 'text-[var(--color-cat-national)]',  border: 'border-[color-mix(in_srgb,var(--color-cat-national)_35%,transparent)]' },
  astronomical: { bg: 'bg-[color-mix(in_srgb,var(--color-cat-other)_15%,transparent)]',     text: 'text-[var(--color-cat-other)]',     border: 'border-[color-mix(in_srgb,var(--color-cat-other)_35%,transparent)]' },
  other:        { bg: 'bg-[var(--bg-subtle)]',                                              text: 'text-[var(--text-secondary)]',      border: 'border-[var(--border-default)]' },
};

interface CategoryBadgeProps {
  category: FestivalCategory | 'other';
  className?: string;
  children?: React.ReactNode;
}

export const CategoryBadge = ({ category, className, children }: CategoryBadgeProps) => {
  const c = CATEGORY_TO_COLOR[category] ?? CATEGORY_TO_COLOR.other;
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] uppercase tracking-widest border font-data',
        c.bg,
        c.text,
        c.border,
        className,
      )}
    >
      {children ?? category}
    </span>
  );
};
