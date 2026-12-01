import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

export interface UserInput {
  email: string;
  password: string;
  name: string;
  role: string;
}

export function useUsers() {
  const [data, setData] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: rows, error: err } = await supabase
        .from('admin_users')
        .select('*')
        .order('created_at', { ascending: false });
      if (err) throw err;
      setData(rows ?? []);
    } catch (e: any) {
      setError(e.message ?? 'Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (input: UserInput) => {
    // 1. Sign up di Supabase Auth
    const { data: authData, error: authErr } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: { name: input.name, role: input.role },
      },
    });
    if (authErr) throw new Error(authErr.message);
    if (!authData.user) throw new Error('Gagal membuat akun pengguna');

    // 2. Simpan ke tabel admin_users
    const { error: dbErr } = await supabase.from('admin_users').insert({
      id: authData.user.id,
      email: input.email,
      name: input.name,
      role: input.role,
    });
    if (dbErr) throw new Error(dbErr.message);

    await fetch();
  };

  const update = async (id: string, input: Partial<Pick<AppUser, 'name' | 'role'>>) => {
    const { error: err } = await supabase
      .from('admin_users')
      .update({ name: input.name, role: input.role })
      .eq('id', id);
    if (err) throw new Error(err.message);
    await fetch();
  };

  const remove = async (id: string) => {
    const { error: err } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', id);
    if (err) throw new Error(err.message);
    await fetch();
  };

  return { data, loading, error, create, update, remove, refetch: fetch };
}
