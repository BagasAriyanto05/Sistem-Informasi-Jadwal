import { useState, useEffect } from 'react';
import { Modal } from './Modal';
import type { Student } from '@/types';
import type { StudentInput } from '@/hooks/useStudents';
import { programStudyOptions } from '@/data/sampleData';

interface StudentFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: StudentInput) => Promise<void>;
  initial?: Student | null;
}

const emptyForm: StudentInput = {
  nim: '',
  name: '',
  program: '',
  advisor: '',
  thesisTitle: '',
  status: 'Aktif',
};

export function StudentFormModal({ open, onClose, onSubmit, initial }: StudentFormModalProps) {
  const [form, setForm] = useState<StudentInput>(emptyForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          nim: initial.nim,
          name: initial.name,
          program: initial.program,
          advisor: initial.advisor,
          thesisTitle: initial.thesisTitle || '',
          status: initial.status,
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
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-base">NIM</label>
          <input type="text" name="nim" value={form.nim} onChange={handleChange} required placeholder="2021001001" className="input-base" />
        </div>
        <div>
          <label className="label-base">Nama Lengkap</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Nama lengkap mahasiswa" className="input-base" />
        </div>
        <div>
          <label className="label-base">Program Studi</label>
          <select name="program" value={form.program} onChange={handleChange} required className="input-base">
            <option value="">Pilih Program Studi</option>
            {programStudyOptions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label-base">Dosen Pembimbing</label>
          <input type="text" name="advisor" value={form.advisor} onChange={handleChange} required placeholder="Nama dosen pembimbing" className="input-base" />
        </div>
        <div>
          <label className="label-base">Judul Tugas Akhir</label>
          <input type="text" name="thesisTitle" value={form.thesisTitle} onChange={handleChange} placeholder="Judul tugas akhir mahasiswa" className="input-base" />
        </div>
        <div>
          <label className="label-base">Status</label>
          <select name="status" value={form.status} onChange={handleChange} required className="input-base">
            <option value="Aktif">Aktif</option>
            <option value="Lulus">Lulus</option>
            <option value="Cuti">Cuti</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Tambah Mahasiswa'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
