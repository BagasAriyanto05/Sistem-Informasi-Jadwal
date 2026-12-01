import { useState, useEffect, useCallback, useRef } from 'react';
import { Modal } from './Modal';
import { CheckCircle2, ChevronDown, X } from 'lucide-react';
import type { ScheduleItem, Student, Lecturer } from '@/types';
import type { ScheduleInput } from '@/hooks/useSchedules';

interface ScheduleFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ScheduleInput) => Promise<void>;
  initial?: ScheduleItem | null;
  students: Student[];
  lecturers: Lecturer[];
}

const emptyForm: ScheduleInput = {
  date: '',
  startTime: '',
  endTime: '',
  type: 'Seminar Proposal',
  room: '',
  studentName: '',
  nim: '',
  advisor: '',
  examiner1: '',
  examiner2: '',
  thesisTitle: '',
};

/* ─── Custom Dosen Dropdown ─── */
function DosenSelect({
  label,
  value,
  onChange,
  lecturers,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (name: string) => void;
  lecturers: Lecturer[];
  placeholder: string;
  required?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  const filtered = lecturers.filter(
    (l) =>
      search === '' ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.title.toLowerCase().includes(search.toLowerCase())
  );

  const selected = lecturers.find((l) => l.name === value);

  return (
    <div>
      <label className="label-base">{label}</label>
      <div ref={ref} className="relative">
        {/* Trigger button */}
        <button
          type="button"
          onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
          className="input-base flex w-full items-center justify-between gap-2 text-left"
        >
          {selected ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-navy-900">{selected.name}</p>
              <p className="truncate text-xs text-slate-400">
                {selected.title} • P1: {selected.examiner1Count} • P2: {selected.examiner2Count}
              </p>
            </div>
          ) : (
            <span className="text-sm text-slate-400">{placeholder}</span>
          )}
          <div className="flex shrink-0 items-center gap-1">
            {value && (
              <span
                role="button"
                tabIndex={-1}
                onClick={(e) => { e.stopPropagation(); onChange(''); }}
                className="rounded p-0.5 hover:bg-slate-200"
              >
                <X className="h-3.5 w-3.5 text-slate-400" />
              </span>
            )}
            <ChevronDown className={`h-4 w-4 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {/* Hidden native input for form validation */}
        {required && (
          <input
            tabIndex={-1}
            value={value}
            onChange={() => {}}
            required
            className="pointer-events-none absolute bottom-0 left-0 h-0 w-0 opacity-0"
          />
        )}

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute left-0 z-50 mt-1 max-h-60 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
            {/* Search */}
            <div className="border-b border-slate-100 p-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari dosen..."
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-navy-400 focus:ring-1 focus:ring-navy-400"
                autoFocus
              />
            </div>

            {/* Options */}
            <div className="max-h-48 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-slate-400">Tidak ditemukan</p>
              ) : (
                filtered.map((l) => (
                  <button
                    type="button"
                    key={l.id}
                    onClick={() => {
                      onChange(l.name);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`flex w-full flex-col px-3 py-2.5 text-left transition hover:bg-navy-50/60 ${
                      l.name === value ? 'bg-navy-50' : ''
                    }`}
                  >
                    <span className="text-sm font-medium text-navy-900">{l.name}</span>
                    <span className="text-xs text-slate-400">
                      {l.title} • Penguji 1: {l.examiner1Count} • Penguji 2: {l.examiner2Count}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Modal ─── */
export function ScheduleFormModal({ open, onClose, onSubmit, initial, students, lecturers }: ScheduleFormModalProps) {
  const [form, setForm] = useState<ScheduleInput>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [nimMatched, setNimMatched] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          date: initial.date,
          startTime: initial.startTime,
          endTime: initial.endTime,
          type: initial.type,
          room: initial.room,
          studentName: initial.studentName,
          nim: initial.nim,
          advisor: initial.advisor,
          examiner1: initial.examiner1,
          examiner2: initial.examiner2,
          thesisTitle: initial.thesisTitle,
        });
        setNimMatched(true);
      } else {
        setForm(emptyForm);
        setNimMatched(false);
      }
    }
  }, [open, initial]);

  /* Auto-fill when NIM matches a student */
  const handleNimChange = useCallback(
    (nimValue: string) => {
      setForm((prev) => ({ ...prev, nim: nimValue }));

      const matched = students.find((s) => s.nim === nimValue.trim());
      if (matched) {
        setForm((prev) => ({
          ...prev,
          nim: nimValue,
          studentName: matched.name,
          thesisTitle: matched.thesisTitle || '',
          advisor: matched.advisor || '',
        }));
        setNimMatched(true);
      } else {
        if (nimMatched) {
          setForm((prev) => ({
            ...prev,
            studentName: '',
            thesisTitle: '',
            advisor: '',
          }));
        }
        setNimMatched(false);
      }
    },
    [students, nimMatched]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'nim') {
      handleNimChange(value);
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  /* Filter lecturers for examiner dropdowns */
  const availableExaminers1 = lecturers.filter(
    (l) => l.name !== form.advisor && l.name !== form.examiner2
  );
  const availableExaminers2 = lecturers.filter(
    (l) => l.name !== form.advisor && l.name !== form.examiner1
  );

  /* Lecturers available for advisor (exclude selected examiners) */
  const availableAdvisors = lecturers.filter(
    (l) => l.name !== form.examiner1 && l.name !== form.examiner2
  );

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Jadwal' : 'Tambah Jadwal'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Row: Tanggal, Jam Mulai, Jam Selesai */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-base">Tanggal</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} required className="input-base" />
          </div>
          <div>
            <label className="label-base">Jam Mulai</label>
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required className="input-base" />
          </div>
          <div>
            <label className="label-base">Jam Selesai</label>
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required className="input-base" />
          </div>
        </div>

        {/* Row: Jenis & Ruangan */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Jenis</label>
            <select name="type" value={form.type} onChange={handleChange} required className="input-base">
              <option value="Seminar Proposal">Seminar Proposal</option>
              <option value="Ujian Sarjana">Ujian Sarjana</option>
            </select>
          </div>
          <div>
            <label className="label-base">Ruangan</label>
            <input type="text" name="room" value={form.room} onChange={handleChange} required placeholder="Lab 1 / Ruang Sidang" className="input-base" />
          </div>
        </div>

        {/* NIM — with auto-fill indicator */}
        <div>
          <label className="label-base">NIM</label>
          <div className="relative">
            <input
              type="text"
              name="nim"
              value={form.nim}
              onChange={handleChange}
              required
              placeholder="Masukkan NIM mahasiswa"
              className="input-base pr-10"
            />
            {nimMatched && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" title="NIM ditemukan, data otomatis terisi">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            )}
          </div>
          {form.nim && !nimMatched && (
            <p className="mt-1 text-xs text-amber-600">NIM tidak ditemukan di data mahasiswa. Isi data secara manual.</p>
          )}
          {nimMatched && (
            <p className="mt-1 text-xs text-emerald-600">Data mahasiswa ditemukan — nama, judul TA, dan pembimbing otomatis terisi.</p>
          )}
        </div>

        {/* Nama Mahasiswa */}
        <div>
          <label className="label-base">Nama Mahasiswa</label>
          <input
            type="text"
            name="studentName"
            value={form.studentName}
            onChange={handleChange}
            required
            placeholder="Nama lengkap mahasiswa"
            className={`input-base ${nimMatched ? 'bg-slate-50 text-slate-700' : ''}`}
            readOnly={nimMatched}
          />
        </div>

        {/* Judul Tugas Akhir */}
        <div>
          <label className="label-base">Judul Tugas Akhir</label>
          <textarea
            name="thesisTitle"
            value={form.thesisTitle}
            onChange={handleChange}
            required
            placeholder="Judul tugas akhir mahasiswa"
            rows={2}
            className={`input-base resize-none ${nimMatched ? 'bg-slate-50 text-slate-700' : ''}`}
            readOnly={nimMatched}
          />
        </div>

        {/* Dosen Pembimbing */}
        <div>
          <label className="label-base">Dosen Pembimbing</label>
          {nimMatched ? (
            <input
              type="text"
              name="advisor"
              value={form.advisor}
              readOnly
              className="input-base bg-slate-50 text-slate-700"
            />
          ) : (
            <DosenSelect
              label=""
              value={form.advisor}
              onChange={(name) => setForm((prev) => ({ ...prev, advisor: name }))}
              lecturers={availableAdvisors}
              placeholder="Pilih Dosen Pembimbing"
              required
            />
          )}
        </div>

        {/* Row: Dosen Penguji 1 & 2 — custom dropdown */}
        <div className="grid gap-4 sm:grid-cols-2">
          <DosenSelect
            label="Dosen Penguji 1"
            value={form.examiner1}
            onChange={(name) => setForm((prev) => ({ ...prev, examiner1: name }))}
            lecturers={availableExaminers1}
            placeholder="Pilih Dosen Penguji 1"
            required
          />
          <DosenSelect
            label="Dosen Penguji 2"
            value={form.examiner2}
            onChange={(name) => setForm((prev) => ({ ...prev, examiner2: name }))}
            lecturers={availableExaminers2}
            placeholder="Pilih Dosen Penguji 2"
            required
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50" disabled={loading}>
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Tambah Jadwal'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
