import { GraduationCap } from 'lucide-react';

interface LogoProps {
  variant?: 'full' | 'compact';
  theme?: 'dark' | 'light';
  className?: string;
}

export function Logo({ variant = 'full', theme = 'dark', className = '' }: LogoProps) {
  const textColor = theme === 'dark' ? 'text-white' : 'text-navy-800';
  const subColor = theme === 'dark' ? 'text-navy-200' : 'text-navy-500';
  const bg = theme === 'dark' ? 'bg-white' : 'bg-navy-700';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg} shadow-sm`}>
        <GraduationCap
          className={`h-6 w-6 ${theme === 'dark' ? 'text-navy-700' : 'text-white'}`}
          strokeWidth={2.2}
        />
      </div>
      {variant === 'full' && (
        <div className="flex flex-col leading-tight">
          <span className={`font-display text-lg font-extrabold tracking-tight ${textColor}`}>
            SIJTA
          </span>
          <span className={`text-[11px] font-medium ${subColor}`}>
            Jadwal Tugas Akhir
          </span>
        </div>
      )}
    </div>
  );
}
