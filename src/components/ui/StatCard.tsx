interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: string; positive?: boolean };
  accent?: 'navy' | 'accent' | 'emerald' | 'amber';
}

const accentMap = {
  navy: 'bg-navy-50 text-navy-700',
  accent: 'bg-accent-50 text-accent-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
};

export function StatCard({ label, value, icon, trend, accent = 'navy' }: StatCardProps) {
  return (
    <div className="card p-5 transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-navy-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentMap[accent]}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <p className={`mt-3 text-xs font-medium ${trend.positive ? 'text-emerald-600' : 'text-slate-500'}`}>
          {trend.value}
        </p>
      )}
    </div>
  );
}
