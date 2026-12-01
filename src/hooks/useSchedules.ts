import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { ScheduleItem } from '@/types';

interface ScheduleRow {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  type: string;
  room: string;
  student_name: string;
  nim: string;
  advisor: string;
  examiner1: string;
  examiner2: string;
  thesis_title: string;
}

function rowToSchedule(row: ScheduleRow): ScheduleItem {
  return {
    id: row.id,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    type: row.type as ScheduleItem['type'],
    room: row.room,
    studentName: row.student_name,
    nim: row.nim,
    advisor: row.advisor,
    examiner1: row.examiner1,
    examiner2: row.examiner2,
    thesisTitle: row.thesis_title,
  };
}

export type ScheduleInput = Omit<ScheduleItem, 'id'>;

export function useSchedules() {
  const [data, setData] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: rows, error: err } = await supabase
      .from('schedules')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (err) {
      setError(err.message);
      setData([]);
    } else {
      setData((rows as ScheduleRow[]).map(rowToSchedule));
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const create = async (input: ScheduleInput) => {
    const { error: err } = await supabase.from('schedules').insert({
      date: input.date,
      start_time: input.startTime,
      end_time: input.endTime,
      type: input.type,
      room: input.room,
      student_name: input.studentName,
      nim: input.nim,
      advisor: input.advisor,
      examiner1: input.examiner1,
      examiner2: input.examiner2,
      thesis_title: input.thesisTitle,
    });
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const update = async (id: string, input: ScheduleInput) => {
    const { error: err } = await supabase.from('schedules').update({
      date: input.date,
      start_time: input.startTime,
      end_time: input.endTime,
      type: input.type,
      room: input.room,
      student_name: input.studentName,
      nim: input.nim,
      advisor: input.advisor,
      examiner1: input.examiner1,
      examiner2: input.examiner2,
      thesis_title: input.thesisTitle,
    }).eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  const remove = async (id: string) => {
    const { error: err } = await supabase.from('schedules').delete().eq('id', id);
    if (err) throw new Error(err.message);
    await fetchAll();
  };

  return { data, loading, error, create, update, remove, refetch: fetchAll };
}
