import { useState, useEffect } from 'react';
import { Modal } from './Modal';
import type { Lecturer } from '@/types';
import type { LecturerInput } from '@/hooks/useLecturers';
import { programStudyOptions } from '@/data/sampleData';

interface LecturerFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LecturerInput) => Promise<void>;
  initial?: Lecturer | null;
}

const emptyForm: LecturerInput = {
  nidn: '',
  name: '',
  title: '',
  program: '',
};

export function LecturerFormModal({ open, onClose, onSubmit, initial }: LecturerFormModalProps) {
  const [form, setForm] = useState<LecturerInput>(emptyForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          nidn: initial.nidn,
          name: initial.name,
          title: initial.title,
          program: initial.program,
        });
      } else {
        setForm(emptyForm);
      }
    }
  }, [open, initial]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Dosen' : 'Tambah Dosen'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-base">NIDN</label>
          <input type="text" name="nidn" value={form.nidn} onChange={handleChange} required placeholder="0021018001" className="input-base" />
        </div>
        <div>
          <label className="label-base">Nama Lengkap (dengan gelar)</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Dr. Nama Dosen, M.Kom." className="input-base" />
        </div>
        <div>
          <label className="label-base">Jabatan Fungsional</label>
          <select name="title" value={form.title} onChange={handleChange} required className="input-base">
            <option value="">Pilih Jabatan</option>
            <option value="Asisten Ahli">Asisten Ahli</option>
            <option value="Lektor">Lektor</option>
            <option value="Lektor Kepala">Lektor Kepala</option>
            <option value="Guru Besar">Guru Besar</option>
          </select>
        </div>
        <div>
          <label className="label-base">Program Studi</label>
          <select name="program" value={form.program} onChange={handleChange} required className="input-base">
            <option value="">Pilih Program Studi</option>
            {programStudyOptions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* Info: Peran & jumlah dihitung otomatis */}
        {initial && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 ring-1 ring-slate-200">
            <p className="font-medium text-slate-600">Data otomatis (tidak perlu diisi):</p>
            <p className="mt-1">Peran: <span className="font-semibold text-navy-700">{initial.role}</span> • Membimbing: <span className="font-semibold">{initial.guidanceCount}</span> • Penguji 1: <span className="font-semibold">{initial.examiner1Count}</span> • Penguji 2: <span className="font-semibold">{initial.examiner2Count}</span></p>
            <p className="mt-0.5 italic">Data ini dihitung otomatis dari data mahasiswa & jadwal.</p>
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50" disabled={loading}>
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Tambah Dosen'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
