import { useState, useEffect } from 'react';
import { Modal } from './Modal';
import type { AppUser, UserInput } from '@/hooks/useUsers';

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UserInput) => Promise<void>;
  initial?: AppUser | null;
}

const emptyForm: UserInput = {
  email: '',
  password: '',
  name: '',
  role: 'Admin',
};

export function UserFormModal({ open, onClose, onSubmit, initial }: UserFormModalProps) {
  const [form, setForm] = useState<UserInput>(emptyForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          email: initial.email,
          password: '',
          name: initial.name,
          role: initial.role,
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
      alert(err instanceof Error ? err.message : 'Gagal menyimpan data pengguna');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Pengguna' : 'Tambah Pengguna'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-base">Nama Lengkap</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Nama pengguna"
            className="input-base"
          />
        </div>
        <div>
          <label className="label-base">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            disabled={!!initial}
            placeholder="email@example.com"
            className="input-base"
          />
          {initial && (
            <p className="mt-1 text-xs text-slate-400">Email tidak dapat diubah.</p>
          )}
        </div>
        {!initial && (
          <div>
            <label className="label-base">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required={!initial}
              minLength={6}
              placeholder="Minimal 6 karakter"
              className="input-base"
            />
          </div>
        )}
        <div>
          <label className="label-base">Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            required
            className="input-base"
          >
            <option value="Admin">Admin</option>
            <option value="Operator">Operator</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            disabled={loading}
          >
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
