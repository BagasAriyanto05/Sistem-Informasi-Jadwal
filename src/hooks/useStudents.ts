import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Student } from '@/types';

export type StudentInput = Omit<Student, 'id'>;

/* Map camelCase app fields → snake_case Supabase columns */
function toRow(input: StudentInput) {
  return {
    nim: input.nim,
    name: input.name,
    program: input.program,
    advisor: input.advisor,
    thesis_title: input.thesisTitle,
    status: input.status,
  };
}

/* Map snake_case Supabase row → camelCase app type */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toStudent(row: any): Student {
  return {
    id: row.id,
    nim: row.nim,
    name: row.name,
    program: row.program,
    advisor: row.advisor,
    thesisTitle: row.thesis_title ?? '',
    status: row.status,
  };
}

export function useStudents() {
  const [data, setData] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: rows, error: err } = await supabase
      .from('students')
      .select('*')
      .order('name', { ascending: true });

    if (err) {
      setError(err.message);
      setData([]);
    } else {
      setData((rows ?? []).map(toStudent));
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const create = async (input: StudentInput) => {
    const { error: err } = await supabase.from('students').insert(toRow(input));
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const update = async (id: string, input: StudentInput) => {
    const { error: err } = await supabase.from('students').update(toRow(input)).eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const remove = async (id: string) => {
    const { error: err } = await supabase.from('students').delete().eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const bulkCreate = async (inputs: StudentInput[]) => {
    const { error: err } = await supabase.from('students').insert(inputs.map(toRow));
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  return { data, loading, error, create, update, remove, bulkCreate, refetch: fetchAll };
}
