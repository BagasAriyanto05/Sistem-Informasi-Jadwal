import {
  LayoutDashboard,
  CalendarDays,
  Users,
  UserCog,
  Settings2,
  FileText,
  MessageCircle,
  ShieldCheck,
  LogOut,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';

export type AdminPage =
  | 'dashboard'
  | 'jadwal'
  | 'mahasiswa'
  | 'dosen'
  | 'pengguna'
  | 'publikasi'
  | 'template'
  | 'whatsapp';

interface SidebarProps {
  active: AdminPage;
  onNavigate: (page: AdminPage) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItems: Array<{ id: AdminPage; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
  { id: 'jadwal', label: 'Jadwal Tugas Akhir', icon: <CalendarDays className="h-[18px] w-[18px]" /> },
  { id: 'mahasiswa', label: 'Data Mahasiswa', icon: <Users className="h-[18px] w-[18px]" /> },
  { id: 'dosen', label: 'Data Dosen', icon: <UserCog className="h-[18px] w-[18px]" /> },
  { id: 'pengguna', label: 'Kelola Pengguna', icon: <ShieldCheck className="h-[18px] w-[18px]" /> },
  { id: 'publikasi', label: 'Pengaturan Publikasi', icon: <Settings2 className="h-[18px] w-[18px]" /> },
  { id: 'template', label: 'Template Undangan', icon: <FileText className="h-[18px] w-[18px]" /> },
  { id: 'whatsapp', label: 'Pengiriman WhatsApp', icon: <MessageCircle className="h-[18px] w-[18px]" /> },
];

export function Sidebar({ active, onNavigate, onLogout, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/50 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-900 text-navy-100 transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Logo theme="dark" />
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-navy-400">
            Menu Utama
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onNavigate(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                        : 'text-navy-200 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className={isActive ? 'text-white' : 'text-navy-300 group-hover:text-white'}>
                      {item.icon}
                    </span>
                    {item.label}
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-400" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-200 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
