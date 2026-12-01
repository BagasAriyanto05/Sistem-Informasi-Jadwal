import { Menu, Bell, Search } from 'lucide-react';

interface AdminTopbarProps {
  title: string;
  subtitle?: string;
  onOpenMobile: () => void;
}

export function AdminTopbar({ title, subtitle, onOpenMobile }: AdminTopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onOpenMobile}
        className="rounded-lg p-2 text-navy-700 hover:bg-navy-50 lg:hidden"
        aria-label="Buka menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-lg font-bold text-navy-900">{title}</h1>
        {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
      </div>

      <div className="hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari..."
            className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-200"
          />
        </div>
      </div>

      <button
        className="relative rounded-lg p-2 text-navy-700 transition-colors hover:bg-navy-50"
        aria-label="Notifikasi"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
      </button>

      <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-sm font-semibold text-white">
          AD
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-semibold leading-tight text-navy-900">Admin Akademik</p>
          <p className="text-xs text-slate-500">admin@universitas.ac.id</p>
        </div>
      </div>
    </header>
  );
}
