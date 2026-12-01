import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Lecturer } from '@/types';

/**
 * LecturerInput — only DB-stored fields (no computed fields).
 * role, guidanceCount, examiner1Count, examiner2Count, totalSchedules
 * are all computed at fetch time from students & schedules tables.
 */
export type LecturerInput = Omit<
  Lecturer,
  'id' | 'role' | 'guidanceCount' | 'examiner1Count' | 'examiner2Count' | 'totalSchedules'
>;

/* Map camelCase app fields → snake_case Supabase columns (DB-stored only) */
function toRow(input: LecturerInput) {
  return {
    nidn: input.nidn,
    name: input.name,
    title: input.title,
    program: input.program,
  };
}

export function useLecturers() {
  const [data, setData] = useState<Lecturer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: rows, error: err } = await supabase
      .from('lecturers')
      .select('id, nidn, name, title, program')
      .order('name', { ascending: true });

    if (err) {
      setError(err.message);
      setData([]);
    } else {
      // Fetch students to compute guidance counts
      const { data: students } = await supabase.from('students').select('advisor');
      // Fetch schedules to compute examiner counts & total schedules
      const { data: schedules } = await supabase.from('schedules').select('advisor, examiner1, examiner2');

      // Count guidance (from students table)
      const guidanceMap: Record<string, number> = {};
      (students ?? []).forEach((s: { advisor: string }) => {
        if (s.advisor) guidanceMap[s.advisor] = (guidanceMap[s.advisor] || 0) + 1;
      });

      // Count examiner1, examiner2, totalSchedules (from schedules table)
      const examiner1Map: Record<string, number> = {};
      const examiner2Map: Record<string, number> = {};
      const totalMap: Record<string, number> = {};
      (schedules ?? []).forEach((s: { advisor: string; examiner1: string; examiner2: string }) => {
        if (s.examiner1) examiner1Map[s.examiner1] = (examiner1Map[s.examiner1] || 0) + 1;
        if (s.examiner2) examiner2Map[s.examiner2] = (examiner2Map[s.examiner2] || 0) + 1;
        [s.advisor, s.examiner1, s.examiner2].forEach((name) => {
          if (name) totalMap[name] = (totalMap[name] || 0) + 1;
        });
      });

      setData(
        (rows ?? []).map((r) => {
          const gc = guidanceMap[r.name] || 0;
          const e1 = examiner1Map[r.name] || 0;
          const e2 = examiner2Map[r.name] || 0;

          // Determine role based on guidance and examiner activity
          let role: Lecturer['role'];
          const isAdvisor = gc > 0;
          const isExaminer = e1 > 0 || e2 > 0;
          if (isAdvisor && isExaminer) role = 'Pembimbing & Penguji';
          else if (isAdvisor) role = 'Pembimbing';
          else if (isExaminer) role = 'Penguji';
          else role = '-';

          return {
            id: r.id,
            nidn: r.nidn,
            name: r.name,
            title: r.title,
            program: r.program,
            role,
            guidanceCount: gc,
            examiner1Count: e1,
            examiner2Count: e2,
            totalSchedules: totalMap[r.name] || 0,
          };
        })
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const create = async (input: LecturerInput) => {
    const { error: err } = await supabase.from('lecturers').insert(toRow(input));
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const update = async (id: string, input: LecturerInput) => {
    const { error: err } = await supabase.from('lecturers').update(toRow(input)).eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const remove = async (id: string) => {
    const { error: err } = await supabase.from('lecturers').delete().eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const bulkCreate = async (inputs: LecturerInput[]) => {
    const { error: err } = await supabase.from('lecturers').insert(inputs.map(toRow));
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  return { data, loading, error, create, update, remove, bulkCreate, refetch: fetchAll };
}
