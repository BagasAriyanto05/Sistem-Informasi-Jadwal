interface BadgeProps {
  children: React.ReactNode;
  color?: 'navy' | 'accent' | 'green' | 'amber' | 'slate';
  className?: string;
}

const colorMap: Record<NonNullable<BadgeProps['color']>, string> = {
  navy: 'bg-navy-50 text-navy-700 ring-navy-200',
  accent: 'bg-accent-50 text-accent-700 ring-accent-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function Badge({ children, color = 'slate', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${colorMap[color]} ${className}`}
    >
      {children}
    </span>
  );
}
