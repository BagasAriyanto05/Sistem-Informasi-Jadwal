import { useCallback, useMemo, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  Search,
  Calendar,
  Filter,
  Download,
  FileDown,
  GraduationCap,
  Users,
  CalendarClock,
  X,
  MapPin,
  Loader2,
  EyeOff,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Badge } from '@/components/ui/Badge';
import {
  seminarTypes,
  classRooms,
  formatDateShortID,
} from '@/data/sampleData';
import { useSchedules } from '@/hooks/useSchedules';
import { usePublicationSettings } from '@/hooks/usePublicationSettings';
import type { ScheduleItem } from '@/types';

export function PublicDashboard() {
  const { data: scheduleData, loading } = useSchedules();
  const { settings: pubSettings, loading: pubLoading } = usePublicationSettings();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [downloading, setDownloading] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  const vc = pubSettings.visibleColumns;

  const filtered = useMemo(() => {
    return scheduleData.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.studentName.toLowerCase().includes(search.toLowerCase()) ||
        item.nim.toLowerCase().includes(search.toLowerCase()) ||
        item.thesisTitle.toLowerCase().includes(search.toLowerCase()) ||
        item.advisor.toLowerCase().includes(search.toLowerCase());
      const matchesDate = dateFilter === '' || item.date === dateFilter;
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const matchesClass = classFilter === 'all' || item.room === classFilter;
      return matchesSearch && matchesDate && matchesType && matchesClass;
    });
  }, [scheduleData, search, dateFilter, typeFilter, classFilter]);

  const uniqueDates = useMemo(
    () => Array.from(new Set(scheduleData.map((s) => s.date))).sort(),
    [scheduleData]
  );

  const resetFilters = () => {
    setSearch('');
    setDateFilter('');
    setTypeFilter('all');
    setClassFilter('all');
  };

  const hasActiveFilters =
    search !== '' || dateFilter !== '' || typeFilter !== 'all' || classFilter !== 'all';

  const handleDownloadPNG = useCallback(async () => {
    if (filtered.length === 0 || downloading) return;
    setDownloading(true);

    try {
      const container = document.createElement('div');
      container.style.cssText =
        'position:fixed;left:-99999px;top:0;background:#fff;padding:32px;width:max-content;';

      // Header
      const header = document.createElement('div');
      header.style.cssText = 'margin-bottom:20px;';
      header.innerHTML = `
        <h1 style="font-family:system-ui,sans-serif;font-size:22px;font-weight:800;color:#0f172a;margin:0;">
          Sistem Informasi Jadwal Tugas Akhir
        </h1>
        <p style="font-family:system-ui,sans-serif;font-size:13px;color:#64748b;margin:4px 0 0;">
          Jadwal Ujian Sarjana dan Seminar Proposal &mdash; Diunduh ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <hr style="border:none;border-top:2px solid #1e3a5f;margin-top:12px;" />
      `;
      container.appendChild(header);

      // Build columns based on visible settings
      const allCols: { label: string; key: string; getValue: (item: ScheduleItem, idx: number) => string }[] = [];
      allCols.push({ label: 'No', key: 'no', getValue: (_, idx) => String(idx + 1) });
      if (vc.date) allCols.push({ label: 'Hari/Tanggal', key: 'date', getValue: (item) => formatDateShortID(item.date) });
      if (vc.time) {
        allCols.push({ label: 'Jam Mulai', key: 'startTime', getValue: (item) => item.startTime });
        allCols.push({ label: 'Jam Selesai', key: 'endTime', getValue: (item) => item.endTime });
      }
      if (vc.type) allCols.push({ label: 'Jenis Seminar', key: 'type', getValue: (item) => item.type });
      if (vc.room) allCols.push({ label: 'Kelas', key: 'room', getValue: (item) => item.room });
      if (vc.studentName) allCols.push({ label: 'Nama Mahasiswa', key: 'studentName', getValue: (item) => item.studentName });
      if (vc.nim) allCols.push({ label: 'NIM', key: 'nim', getValue: (item) => item.nim });
      if (vc.advisor) allCols.push({ label: 'Pembimbing', key: 'advisor', getValue: (item) => item.advisor });
      if (vc.examiner) {
        allCols.push({ label: 'Penguji 1', key: 'examiner1', getValue: (item) => item.examiner1 });
        allCols.push({ label: 'Penguji 2', key: 'examiner2', getValue: (item) => item.examiner2 });
      }
      if (vc.thesisTitle) allCols.push({ label: 'Judul Tugas Akhir', key: 'thesisTitle', getValue: (item) => item.thesisTitle });

      // Build table
      const table = document.createElement('table');
      table.style.cssText =
        'border-collapse:collapse;font-family:system-ui,sans-serif;font-size:12px;width:100%;';

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      allCols.forEach((col) => {
        const th = document.createElement('th');
        th.textContent = col.label;
        th.style.cssText =
          'padding:8px 10px;text-align:left;background:#1e3a5f;color:#fff;font-weight:600;white-space:nowrap;border:1px solid #1e3a5f;';
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      filtered.forEach((item, idx) => {
        const tr = document.createElement('tr');
        tr.style.cssText = idx % 2 === 0 ? 'background:#fff;' : 'background:#f1f5f9;';

        allCols.forEach((col) => {
          const td = document.createElement('td');
          td.textContent = col.getValue(item, idx);
          td.style.cssText =
            'padding:7px 10px;border:1px solid #e2e8f0;color:#1e293b;vertical-align:top;' +
            (col.key === 'thesisTitle' ? 'max-width:280px;' : 'white-space:nowrap;');
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      container.appendChild(table);

      // Footer
      const footer = document.createElement('div');
      footer.style.cssText = 'margin-top:16px;text-align:right;';
      footer.innerHTML = `
        <p style="font-family:system-ui,sans-serif;font-size:11px;color:#94a3b8;margin:0;">
          SIJTA &copy; ${new Date().getFullYear()} &mdash; Total: ${filtered.length} jadwal
        </p>
      `;
      container.appendChild(footer);

      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      document.body.removeChild(container);

      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.download = `Jadwal_Tugas_Akhir_${dateStr}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Gagal mengunduh PNG:', err);
      alert('Gagal membuat gambar jadwal. Silakan coba lagi.');
    } finally {
      setDownloading(false);
    }
  }, [filtered, downloading, vc]);

  const handleDownloadInvitation = (item: ScheduleItem) => {
    alert(`Undangan untuk ${item.studentName} (${item.type}) akan diunduh.`);
  };

  // Show loading state while publication settings are being fetched
  if (pubLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <Logo theme="light" />
              <nav className="hidden md:flex items-center gap-1">
                <a href="#/" className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50">Beranda</a>
                <a href="#/login" className="btn-secondary !py-2 !px-3.5">Masuk Admin</a>
              </nav>
            </div>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center gap-3 py-32 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm">Memuat data...</p>
        </div>
      </div>
    );
  }

  // Show unpublished message when schedule is not published
  if (!pubSettings.isPublished) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <Logo theme="light" />
              <nav className="hidden md:flex items-center gap-1">
                <a href="#/" className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50">Beranda</a>
                <a href="#/login" className="btn-secondary !py-2 !px-3.5">Masuk Admin</a>
              </nav>
            </div>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center gap-4 py-32">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <EyeOff className="h-8 w-8 text-slate-400" />
          </div>
          <div className="text-center">
            <h2 className="font-display text-xl font-bold text-navy-900">Jadwal Belum Dipublikasikan</h2>
            <p className="mt-2 text-sm text-slate-500 max-w-md">
              Jadwal tugas akhir saat ini belum tersedia untuk publik.
              Silakan hubungi admin akademik untuk informasi lebih lanjut.
            </p>
          </div>
        </div>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <p className="text-center text-xs text-slate-500">
              SIJTA — Sistem Informasi Jadwal Tugas Akhir &copy; 2026. Portal Akademik Universitas.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* University header */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Logo theme="light" />
            <nav className="hidden md:flex items-center gap-1">
              <a
                href="#/"
                className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50"
              >
                Beranda
              </a>
              <a
                href="#/login"
                className="btn-secondary !py-2 !px-3.5"
              >
                Masuk Admin
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-900">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white blur-3xl" />
          <div className="absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-accent-400 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-navy-100 ring-1 ring-white/20">
              <GraduationCap className="h-3.5 w-3.5" />
              Portal Akademik Universitas
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Sistem Informasi Jadwal Tugas Akhir
            </h1>
            <p className="mt-3 text-base text-navy-100 sm:text-lg">
              Informasi Jadwal Ujian Sarjana dan Seminar Proposal
            </p>
            <div className="mt-8 flex flex-wrap gap-6 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold leading-none">
                    {scheduleData.length}
                  </p>
                  <p className="text-xs text-navy-200">Jadwal Aktif</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold leading-none">
                    {uniqueDates.length}
                  </p>
                  <p className="text-xs text-navy-200">Hari Pelaksanaan</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule table */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="card overflow-hidden">
          {/* Filter bar */}
          <div className="border-b border-slate-200 bg-slate-50/60 p-4 sm:p-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari nama mahasiswa, NIM, judul, atau pembimbing..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input-base pl-9"
                  />
                </div>
                <button
                  onClick={handleDownloadPNG}
                  disabled={downloading || filtered.length === 0}
                  className="btn-primary lg:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Unduh Jadwal (PNG)
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Tanggal
                  </label>
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="input-base"
                  >
                    <option value="">Semua Tanggal</option>
                    {uniqueDates.map((d) => (
                      <option key={d} value={d}>
                        {formatDateShortID(d)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5" /> Jenis Seminar
                  </label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="input-base"
                  >
                    <option value="all">Semua Jenis</option>
                    {seminarTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> Kelas
                  </label>
                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="input-base"
                  >
                    <option value="all">Semua Kelas</option>
                    {classRooms.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Menampilkan <span className="font-semibold text-navy-700">{filtered.length}</span> dari{' '}
                    <span className="font-semibold text-navy-700">{scheduleData.length}</span> jadwal
                  </p>
                  <button onClick={resetFilters} className="btn-ghost text-xs">
                    <X className="h-3.5 w-3.5" /> Reset Filter
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div ref={tableRef} className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50/50">
                  <th className="px-4 py-3.5 font-semibold text-navy-700 w-12">No</th>
                  {vc.date && <th className="px-4 py-3.5 font-semibold text-navy-700">Hari/Tanggal</th>}
                  {vc.time && <th className="px-4 py-3.5 font-semibold text-navy-700">Jam Mulai</th>}
                  {vc.time && <th className="px-4 py-3.5 font-semibold text-navy-700">Jam Selesai</th>}
                  {vc.type && <th className="px-4 py-3.5 font-semibold text-navy-700">Jenis Seminar</th>}
                  {vc.room && <th className="px-4 py-3.5 font-semibold text-navy-700">Kelas</th>}
                  {vc.studentName && <th className="px-4 py-3.5 font-semibold text-navy-700">Nama Mahasiswa</th>}
                  {vc.nim && <th className="px-4 py-3.5 font-semibold text-navy-700">NIM</th>}
                  {vc.advisor && <th className="px-4 py-3.5 font-semibold text-navy-700">Pembimbing</th>}
                  {vc.examiner && <th className="px-4 py-3.5 font-semibold text-navy-700">Penguji 1</th>}
                  {vc.examiner && <th className="px-4 py-3.5 font-semibold text-navy-700">Penguji 2</th>}
                  {vc.thesisTitle && <th className="px-4 py-3.5 font-semibold text-navy-700">Judul Tugas Akhir</th>}
                  {vc.invitation && <th className="px-4 py-3.5 font-semibold text-navy-700 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={20} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Search className="h-8 w-8" />
                        <p className="text-sm font-medium">Tidak ada jadwal yang sesuai dengan filter</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="group transition-colors hover:bg-navy-50/30"
                    >
                      <td className="px-4 py-3.5 font-medium text-slate-500">{idx + 1}</td>
                      {vc.date && (
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-navy-800">
                          {formatDateShortID(item.date)}
                        </td>
                      )}
                      {vc.time && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-navy-700">{item.startTime}</td>
                      )}
                      {vc.time && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-navy-700">{item.endTime}</td>
                      )}
                      {vc.type && (
                        <td className="px-4 py-3.5">
                          <Badge color={item.type === 'Ujian Sarjana' ? 'accent' : 'navy'}>
                            {item.type}
                          </Badge>
                        </td>
                      )}
                      {vc.room && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{item.room}</td>
                      )}
                      {vc.studentName && (
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-navy-900">
                          {item.studentName}
                        </td>
                      )}
                      {vc.nim && (
                        <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs text-slate-600">
                          {item.nim}
                        </td>
                      )}
                      {vc.advisor && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{item.advisor}</td>
                      )}
                      {vc.examiner && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{item.examiner1}</td>
                      )}
                      {vc.examiner && (
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{item.examiner2}</td>
                      )}
                      {vc.thesisTitle && (
                        <td className="px-4 py-3.5 max-w-xs">
                          <p className="line-clamp-2 text-slate-600" title={item.thesisTitle}>
                            {item.thesisTitle}
                          </p>
                        </td>
                      )}
                      {vc.invitation && (
                        <td className="px-4 py-3.5">
                          <div className="flex justify-center">
                            <button
                              onClick={() => handleDownloadInvitation(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-700 transition-all hover:border-navy-300 hover:bg-navy-50"
                              title="Unduh Undangan"
                            >
                              <FileDown className="h-3.5 w-3.5" />
                              Undangan
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-slate-500">
            SIJTA — Sistem Informasi Jadwal Tugas Akhir &copy; 2026. Portal Akademik Universitas.
          </p>
        </div>
      </footer>
    </div>
  );
}
