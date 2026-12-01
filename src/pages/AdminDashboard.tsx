import { useState } from 'react';
import {
  CalendarDays,
  Users,
  UserCog,
  CalendarClock,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  FileDown,
  FileSpreadsheet,
  Globe,
  FileText,
  MessageCircle,
  Upload,
  Eye,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { Sidebar, type AdminPage } from '@/components/admin/Sidebar';
import { AdminTopbar } from '@/components/admin/AdminTopbar';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { formatDateShortID } from '@/data/sampleData';

import { useSchedules } from '@/hooks/useSchedules';
import type { ScheduleInput } from '@/hooks/useSchedules';
import { useStudents } from '@/hooks/useStudents';
import type { StudentInput } from '@/hooks/useStudents';
import { useLecturers } from '@/hooks/useLecturers';
import type { LecturerInput } from '@/hooks/useLecturers';
import { usePublicationSettings } from '@/hooks/usePublicationSettings';
import { useUsers } from '@/hooks/useUsers';
import type { UserInput } from '@/hooks/useUsers';

import { ScheduleFormModal } from '@/components/modals/ScheduleFormModal';
import { StudentFormModal } from '@/components/modals/StudentFormModal';
import { LecturerFormModal } from '@/components/modals/LecturerFormModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { ExcelUploadModal } from '@/components/modals/ExcelUploadModal';
import { DosenExcelUploadModal } from '@/components/modals/DosenExcelUploadModal';
import { UserFormModal } from '@/components/modals/UserFormModal';

import type { ScheduleItem, Student, Lecturer, VisibleColumns } from '@/types';
import type { AppUser } from '@/hooks/useUsers';

const pageMeta: Record<AdminPage, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Ringkasan administrasi akademik' },
  jadwal: { title: 'Jadwal Tugas Akhir', subtitle: 'Kelola seluruh jadwal ujian dan seminar' },
  mahasiswa: { title: 'Data Mahasiswa', subtitle: 'Daftar mahasiswa tugas akhir' },
  dosen: { title: 'Data Dosen', subtitle: 'Daftar dosen pembimbing dan penguji' },
  pengguna: { title: 'Kelola Pengguna', subtitle: 'Manajemen akun admin sistem' },
  publikasi: { title: 'Pengaturan Publikasi', subtitle: 'Kontrol visibilitas jadwal publik' },
  template: { title: 'Template Undangan', subtitle: 'Kelola template undangan ujian dan seminar' },
  whatsapp: { title: 'Pengiriman WhatsApp', subtitle: 'Notifikasi jadwal via WhatsApp' },
};

/* ---------- Loading & Error ---------- */
function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="text-sm">Memuat data...</p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="h-6 w-6 text-red-500" />
      </div>
      <p className="text-sm text-red-600">{message}</p>
    </div>
  );
}

/* ---------- Toast Notification ---------- */
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800 shadow-lg">
      {message}
      <button onClick={onClose} className="ml-3 text-emerald-600 hover:text-emerald-800">✕</button>
    </div>
  );
}

export function AdminDashboard() {
  const [active, setActive] = useState<AdminPage>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const schedules = useSchedules();
  const students = useStudents();
  const lecturers = useLecturers();
  const pubSettings = usePublicationSettings();
  const users = useUsers();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = () => {
    window.location.hash = '/login';
  };

  const meta = pageMeta[active];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        active={active}
        onNavigate={(p) => { setActive(p); setMobileOpen(false); }}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminTopbar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl animate-fade-in">
            {active === 'dashboard' && (
              <DashboardOverview
                onNavigate={setActive}
                schedules={schedules.data}
                students={students.data}
                lecturers={lecturers.data}
                loading={schedules.loading || students.loading || lecturers.loading}
              />
            )}
            {active === 'jadwal' && (
              <JadwalPage
                schedules={schedules}
                students={students.data}
                lecturers={lecturers.data}
                onToast={showToast}
              />
            )}
            {active === 'mahasiswa' && (
              <MahasiswaPage
                students={students}
                onToast={showToast}
              />
            )}
            {active === 'dosen' && (
              <DosenPage
                lecturers={lecturers}
                onToast={showToast}
              />
            )}
            {active === 'pengguna' && (
              <PenggunaPage
                users={users}
                onToast={showToast}
              />
            )}
            {active === 'publikasi' && (
              <PublikasiPage
                pubSettings={pubSettings}
                onToast={showToast}
              />
            )}
            {active === 'template' && <TemplatePage />}
            {active === 'whatsapp' && <WhatsAppPage />}
          </div>
        </main>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

/* ---------- Dashboard Overview ---------- */
function DashboardOverview({
  onNavigate,
  schedules,
  students,
  lecturers,
  loading,
}: {
  onNavigate: (p: AdminPage) => void;
  schedules: ScheduleItem[];
  students: Student[];
  lecturers: Lecturer[];
  loading: boolean;
}) {
  const upcoming = [...schedules]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="card relative overflow-hidden bg-gradient-to-br from-navy-700 to-navy-900 p-6 text-white">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-navy-200">Selamat datang kembali,</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Admin Akademik</h2>
            <p className="mt-1 text-sm text-navy-100">
              Anda memiliki {schedules.length} jadwal aktif yang perlu dikelola.
            </p>
          </div>
          <button onClick={() => onNavigate('jadwal')} className="btn-secondary !bg-white/10 !border-white/20 !text-white hover:!bg-white/20">
            Kelola Jadwal <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Jadwal"
          value={loading ? '...' : schedules.length}
          icon={<CalendarDays className="h-5 w-5" />}
          trend={{ value: `${schedules.filter(s => s.type === 'Ujian Sarjana').length} ujian sarjana`, positive: true }}
          accent="navy"
        />
        <StatCard
          label="Total Mahasiswa"
          value={loading ? '...' : students.length}
          icon={<Users className="h-5 w-5" />}
          trend={{ value: `${students.filter(s => s.status === 'Aktif').length} mahasiswa aktif`, positive: true }}
          accent="accent"
        />
        <StatCard
          label="Total Dosen"
          value={loading ? '...' : lecturers.length}
          icon={<UserCog className="h-5 w-5" />}
          trend={{ value: 'Pembimbing & penguji', positive: true }}
          accent="emerald"
        />
        <StatCard
          label="Ujian Mendatang"
          value={loading ? '...' : upcoming.length}
          icon={<CalendarClock className="h-5 w-5" />}
          trend={{ value: '5 hari ke depan', positive: true }}
          accent="amber"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">Jadwal Terbaru</h3>
            <p className="text-xs text-slate-500">Jadwal ujian dan seminar terdekat</p>
          </div>
          <button onClick={() => onNavigate('jadwal')} className="btn-ghost text-sm">
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        {loading ? (
          <LoadingState />
        ) : (
          <div className="divide-y divide-slate-100">
            {upcoming.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex items-center gap-3 sm:w-48">
                  <div className="flex h-11 w-11 flex-col items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                    <span className="text-[10px] font-medium leading-none">
                      {new Date(item.date + 'T00:00:00').toLocaleDateString('id-ID', { month: 'short' }).toUpperCase()}
                    </span>
                    <span className="font-display text-base font-bold leading-tight">
                      {new Date(item.date + 'T00:00:00').getDate()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-900">{formatDateShortID(item.date)}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" /> {item.startTime} - {item.endTime}
                    </p>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-800">{item.studentName}</p>
                  <p className="truncate text-xs text-slate-500">{item.thesisTitle}</p>
                </div>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <Badge color={item.type === 'Ujian Sarjana' ? 'accent' : 'navy'}>{item.type}</Badge>
                  <span className="hidden text-xs text-slate-400 sm:inline">{item.room}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Jadwal Page ---------- */
function JadwalPage({
  schedules,
  students,
  lecturers,
  onToast,
}: {
  schedules: ReturnType<typeof useSchedules>;
  students: Student[];
  lecturers: Lecturer[];
  onToast: (msg: string) => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [deleting, setDeleting] = useState<ScheduleItem | null>(null);

  const handleCreate = async (input: ScheduleInput) => {
    await schedules.create(input);
    onToast('Jadwal berhasil ditambahkan');
  };

  const handleUpdate = async (input: ScheduleInput) => {
    if (!editing) return;
    await schedules.update(editing.id, input);
    onToast('Jadwal berhasil diperbarui');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await schedules.remove(deleting.id);
    onToast('Jadwal berhasil dihapus');
  };

  if (schedules.error) return <ErrorState message={schedules.error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Tambah Jadwal
          </button>
          <button className="btn-secondary">
            <FileDown className="h-4 w-4" /> Ekspor
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        {schedules.loading ? (
          <LoadingState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50/50">
                  <th className="px-4 py-3 font-semibold text-navy-700">No</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Tanggal</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Jam</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Jenis</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Mahasiswa</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Kelas</th>
                  <th className="px-4 py-3 text-center font-semibold text-navy-700">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-sm text-slate-400">
                      Belum ada jadwal. Klik "Tambah Jadwal" untuk memulai.
                    </td>
                  </tr>
                ) : (
                  schedules.data.map((item, idx) => (
                    <tr key={item.id} className="transition-colors hover:bg-navy-50/30">
                      <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-navy-800">
                        {formatDateShortID(item.date)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                        {item.startTime} - {item.endTime}
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={item.type === 'Ujian Sarjana' ? 'accent' : 'navy'}>{item.type}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-navy-900">{item.studentName}</p>
                        <p className="font-mono text-xs text-slate-500">{item.nim}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{item.room}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => { setEditing(item); setFormOpen(true); }}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-navy-100 hover:text-navy-700"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(item)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ScheduleFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleUpdate : handleCreate}
        initial={editing}
        students={students}
        lecturers={lecturers}
      />

      <DeleteConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Jadwal"
        description={`Apakah Anda yakin ingin menghapus jadwal ${deleting?.studentName ?? ''}? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}

/* ---------- Mahasiswa Page ---------- */
function MahasiswaPage({
  students,
  onToast,
}: {
  students: ReturnType<typeof useStudents>;
  onToast: (msg: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [excelOpen, setExcelOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);

  const filtered = students.data.filter(
    (s) =>
      search === '' ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.nim.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (input: StudentInput) => {
    await students.create(input);
    onToast('Mahasiswa berhasil ditambahkan');
  };

  const handleUpdate = async (input: StudentInput) => {
    if (!editing) return;
    await students.update(editing.id, input);
    onToast('Data mahasiswa berhasil diperbarui');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await students.remove(deleting.id);
    onToast('Data mahasiswa berhasil dihapus');
  };

  const handleExcelImport = async (inputs: StudentInput[]) => {
    await students.bulkCreate(inputs);
    onToast(`${inputs.length} data mahasiswa berhasil diimpor`);
  };

  if (students.error) return <ErrorState message={students.error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input
            className="input-base"
            placeholder="Cari mahasiswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100" onClick={() => setExcelOpen(true)}>
            <FileSpreadsheet className="h-4 w-4" /> Import Excel
          </button>
          <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Tambah Mahasiswa
          </button>
        </div>
      </div>
      <div className="card overflow-hidden">
        {students.loading ? (
          <LoadingState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50/50">
                  <th className="px-4 py-3 font-semibold text-navy-700">NIM</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Nama</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Program Studi</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Pembimbing</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Judul TA</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Status</th>
                  <th className="px-4 py-3 text-center font-semibold text-navy-700">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-sm text-slate-400">
                      {search ? 'Tidak ada mahasiswa yang sesuai pencarian.' : 'Belum ada data mahasiswa.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-navy-50/30">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.nim}</td>
                      <td className="px-4 py-3 font-medium text-navy-900">{s.name}</td>
                      <td className="px-4 py-3 text-slate-600">{s.program}</td>
                      <td className="px-4 py-3 text-slate-600">{s.advisor}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate" title={s.thesisTitle}>{s.thesisTitle}</td>
                      <td className="px-4 py-3">
                        <Badge color={s.status === 'Lulus' ? 'green' : s.status === 'Cuti' ? 'amber' : 'navy'}>
                          {s.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => { setEditing(s); setFormOpen(true); }}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-navy-100 hover:text-navy-700"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(s)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StudentFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleUpdate : handleCreate}
        initial={editing}
      />

      <DeleteConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Mahasiswa"
        description={`Apakah Anda yakin ingin menghapus data ${deleting?.name ?? ''}? Tindakan ini tidak dapat dibatalkan.`}
      />

      <ExcelUploadModal
        open={excelOpen}
        onClose={() => setExcelOpen(false)}
        onImport={handleExcelImport}
      />
    </div>
  );
}

/* ---------- Dosen Page ---------- */
function DosenPage({
  lecturers,
  onToast,
}: {
  lecturers: ReturnType<typeof useLecturers>;
  onToast: (msg: string) => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [excelOpen, setExcelOpen] = useState(false);
  const [editing, setEditing] = useState<Lecturer | null>(null);
  const [deleting, setDeleting] = useState<Lecturer | null>(null);

  const handleCreate = async (input: LecturerInput) => {
    await lecturers.create(input);
    onToast('Dosen berhasil ditambahkan');
  };

  const handleUpdate = async (input: LecturerInput) => {
    if (!editing) return;
    await lecturers.update(editing.id, input);
    onToast('Data dosen berhasil diperbarui');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await lecturers.remove(deleting.id);
    onToast('Data dosen berhasil dihapus');
  };

  const handleExcelImport = async (inputs: LecturerInput[]) => {
    await lecturers.bulkCreate(inputs);
    onToast(`${inputs.length} data dosen berhasil diimpor`);
  };

  if (lecturers.error) return <ErrorState message={lecturers.error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input className="input-base" placeholder="Cari dosen..." />
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100" onClick={() => setExcelOpen(true)}>
            <FileSpreadsheet className="h-4 w-4" /> Import Excel
          </button>
          <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Tambah Dosen
          </button>
        </div>
      </div>

      {lecturers.loading ? (
        <LoadingState />
      ) : lecturers.data.length === 0 ? (
        <div className="card py-16 text-center text-sm text-slate-400">
          Belum ada data dosen. Klik "Tambah Dosen" untuk memulai.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lecturers.data.map((l) => (
            <div key={l.id} className="card p-5 transition-shadow hover:shadow-card-hover">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-100 font-display text-base font-bold text-navy-700">
                  {l.name.split(' ').slice(-2).map(w => w[0]).join('').slice(0,2)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-900">{l.name}</p>
                  <p className="text-xs text-slate-500">{l.title} • {l.program}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-blue-50 px-2 py-1.5">
                  <p className="font-display text-lg font-bold text-blue-700">{l.guidanceCount}</p>
                  <p className="text-[10px] text-blue-600">Bimbing</p>
                </div>
                <div className="rounded-lg bg-amber-50 px-2 py-1.5">
                  <p className="font-display text-lg font-bold text-amber-700">{l.examiner1Count}</p>
                  <p className="text-[10px] text-amber-600">Penguji 1</p>
                </div>
                <div className="rounded-lg bg-emerald-50 px-2 py-1.5">
                  <p className="font-display text-lg font-bold text-emerald-700">{l.examiner2Count}</p>
                  <p className="text-[10px] text-emerald-600">Penguji 2</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge color="navy">{l.role}</Badge>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setEditing(l); setFormOpen(true); }}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-navy-100 hover:text-navy-700"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleting(l)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <LecturerFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleUpdate : handleCreate}
        initial={editing}
      />

      <DeleteConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Dosen"
        description={`Apakah Anda yakin ingin menghapus data ${deleting?.name ?? ''}? Tindakan ini tidak dapat dibatalkan.`}
      />

      <DosenExcelUploadModal
        open={excelOpen}
        onClose={() => setExcelOpen(false)}
        onImport={handleExcelImport}
      />
    </div>
  );
}

/* ---------- Publikasi Page ---------- */
const COLUMN_LABELS: { key: keyof VisibleColumns; label: string }[] = [
  { key: 'date', label: 'Hari/Tanggal' },
  { key: 'time', label: 'Jam Mulai & Selesai' },
  { key: 'type', label: 'Jenis Seminar' },
  { key: 'room', label: 'Kelas' },
  { key: 'studentName', label: 'Nama Mahasiswa' },
  { key: 'nim', label: 'NIM' },
  { key: 'advisor', label: 'Pembimbing' },
  { key: 'examiner', label: 'Penguji' },
  { key: 'thesisTitle', label: 'Judul Tugas Akhir' },
  { key: 'invitation', label: 'Unduh Undangan' },
];

function PublikasiPage({
  pubSettings,
  onToast,
}: {
  pubSettings: ReturnType<typeof usePublicationSettings>;
  onToast: (msg: string) => void;
}) {
  const { settings, loading, saving, error, togglePublished, toggleColumn } = pubSettings;

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const handleTogglePublished = async () => {
    const ok = await togglePublished();
    if (ok) {
      onToast(settings.isPublished ? 'Jadwal disembunyikan dari publik' : 'Jadwal dipublikasikan ke halaman publik');
    }
  };

  const handleToggleColumn = async (key: keyof VisibleColumns) => {
    const ok = await toggleColumn(key);
    if (ok) {
      const col = COLUMN_LABELS.find((c) => c.key === key);
      const isNowVisible = !settings.visibleColumns[key];
      onToast(`Kolom "${col?.label}" ${isNowVisible ? 'ditampilkan' : 'disembunyikan'}`);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">Status Publikasi Jadwal</h3>
            <p className="text-sm text-slate-500">
              Aktifkan untuk menampilkan jadwal tugas akhir di halaman publik.
            </p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-lg bg-slate-50 p-4">
          <div>
            <p className="text-sm font-medium text-navy-800">Publikasikan Jadwal</p>
            <p className="text-xs text-slate-500">
              {settings.isPublished ? 'Jadwal dapat dilihat oleh publik' : 'Jadwal disembunyikan dari publik'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
            <button
              onClick={handleTogglePublished}
              disabled={saving}
              className={`relative h-6 w-11 rounded-full transition-colors ${settings.isPublished ? 'bg-navy-600' : 'bg-slate-300'}`}
              role="switch"
              aria-checked={settings.isPublished}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${settings.isPublished ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        {settings.isPublished && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Halaman publik aktif dan dapat diakses di halaman utama.
          </div>
        )}
      </div>

      <div className="card p-6">
        <h3 className="font-display text-base font-bold text-navy-900">Komponen yang Ditampilkan</h3>
        <p className="text-sm text-slate-500">Pilih kolom yang tampil di tabel publik.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {COLUMN_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                settings.visibleColumns[key]
                  ? 'border-navy-200 bg-navy-50/30 text-navy-700'
                  : 'border-slate-200 text-slate-400'
              }`}
            >
              <input
                type="checkbox"
                checked={settings.visibleColumns[key]}
                onChange={() => handleToggleColumn(key)}
                disabled={saving}
                className="h-4 w-4 rounded border-slate-300 text-navy-600 focus:ring-navy-400"
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Pengguna Page ---------- */
function PenggunaPage({
  users,
  onToast,
}: {
  users: ReturnType<typeof useUsers>;
  onToast: (msg: string) => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState<AppUser | null>(null);

  const handleCreate = async (input: UserInput) => {
    await users.create(input);
    onToast('Pengguna berhasil ditambahkan');
  };

  const handleUpdate = async (input: UserInput) => {
    if (!editing) return;
    await users.update(editing.id, { name: input.name, role: input.role });
    onToast('Data pengguna berhasil diperbarui');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await users.remove(deleting.id);
    onToast('Pengguna berhasil dihapus');
  };

  if (users.error) return <ErrorState message={users.error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4" /> Tambah Pengguna
        </button>
      </div>

      <div className="card overflow-hidden">
        {users.loading ? (
          <LoadingState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50/50">
                  <th className="px-4 py-3 font-semibold text-navy-700">No</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Nama</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Email</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Role</th>
                  <th className="px-4 py-3 font-semibold text-navy-700">Tanggal Dibuat</th>
                  <th className="px-4 py-3 text-center font-semibold text-navy-700">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center text-sm text-slate-400">
                      Belum ada pengguna. Klik "Tambah Pengguna" untuk memulai.
                    </td>
                  </tr>
                ) : (
                  users.data.map((u, idx) => (
                    <tr key={u.id} className="transition-colors hover:bg-navy-50/30">
                      <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-navy-900">{u.name}</td>
                      <td className="px-4 py-3 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge color={u.role === 'Admin' ? 'navy' : u.role === 'Operator' ? 'accent' : 'green'}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {new Date(u.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => { setEditing(u); setFormOpen(true); }}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-navy-100 hover:text-navy-700"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(u)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <UserFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleUpdate : handleCreate}
        initial={editing}
      />

      <DeleteConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Pengguna"
        description={`Apakah Anda yakin ingin menghapus pengguna ${deleting?.name ?? ''}? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}

/* ---------- Template Page ---------- */
function TemplatePage() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-1">
        {['Undangan Ujian Sarjana', 'Undangan Seminar Proposal', 'Surat Tugas Penguji', 'Berita Acara'].map((t, i) => (
          <button
            key={t}
            className={`card flex w-full items-center gap-3 p-4 text-left transition-all hover:shadow-card-hover ${i === 0 ? 'ring-2 ring-navy-400' : ''}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-navy-900">{t}</p>
              <p className="text-xs text-slate-500">Template {i === 0 ? 'aktif' : 'tersedia'}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="lg:col-span-2">
        <div className="card p-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h3 className="font-display text-base font-bold text-navy-900">Pratinjau Undangan</h3>
            <div className="flex gap-2">
              <button className="btn-secondary !py-2"><Eye className="h-4 w-4" /> Pratinjau</button>
              <button className="btn-primary !py-2"><Upload className="h-4 w-4" /> Unggah Template</button>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-slate-200 bg-white p-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-navy-500">Undangan</p>
              <h4 className="mt-2 font-display text-xl font-bold text-navy-900">Ujian Sarjana</h4>
              <div className="mx-auto mt-3 h-px w-16 bg-navy-300" />
            </div>
            <div className="mt-6 space-y-2 text-center text-sm text-slate-700">
              <p>Dengan hormat, kami mengundang Bapak/Ibu untuk menghadiri:</p>
              <p>Ujian Sarjana mahasiswa <strong>{`{{nama_mahasiswa}}`}</strong> ({`{{nim}}`})</p>
              <p className="text-xs text-slate-500">Program Studi {`{{program_studi}}`}</p>
              <p className="mt-3 font-medium text-navy-800">{`{{judul_tugas_akhir}}`}</p>
              <p className="mt-3 text-xs text-slate-500">
                Hari/Tanggal: {'{{hari_tanggal}}'}<br />
                Pukul: {'{{jam_mulai}}'} - {'{{jam_selesai}}'} WIB<br />
                Tempat: {'{{kelas}}'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- WhatsApp Page ---------- */
function WhatsAppPage() {
  return (
    <div className="max-w-2xl space-y-5">
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">Pengiriman Notifikasi WhatsApp</h3>
            <p className="text-sm text-slate-500">
              Kirim undangan jadwal kepada penguji, pembimbing, dan mahasiswa secara otomatis.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
          Pengiriman WhatsApp akan diaktifkan setelah integrasi gateway pesan. Saat ini halaman ini untuk konfigurasi template pesan.
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="label-base">Template Pesan</label>
            <textarea
              rows={6}
              className="input-base font-mono text-xs"
              defaultValue={'Yth. {{penerima}}\n\nKami mengundang Anda untuk hadir pada {{jenis_seminar}}:\n\nNama: {{nama_mahasiswa}}\nNIM: {{nim}}\nJudul: {{judul_tugas_akhir}}\nHari/Tanggal: {{hari_tanggal}}\nPukul: {{jam_mulai}} - {{jam_selesai}} WIB\nTempat: {{kelas}}\n\nMohon konfirmasi kehadiran. Terima kasih.'}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {['Pembimbing', 'Penguji 1', 'Penguji 2'].map(r => (
              <label key={r} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-navy-700">
                <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-slate-300 text-navy-600 focus:ring-navy-400" />
                {r}
              </label>
            ))}
          </div>
          <button className="btn-primary" onClick={() => alert('Pengiriman WhatsApp belum diaktifkan.')}>
            <MessageCircle className="h-4 w-4" /> Simpan & Uji Kirim
          </button>
        </div>
      </div>
    </div>
  );
}
