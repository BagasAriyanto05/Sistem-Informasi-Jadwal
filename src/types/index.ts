export type SeminarType = 'Seminar Proposal' | 'Ujian Sarjana';

export interface ScheduleItem {
  id: string;
  date: string; // ISO date
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  type: SeminarType;
  room: string;
  studentName: string;
  nim: string;
  advisor: string;
  examiner1: string;
  examiner2: string;
  thesisTitle: string;
}

export interface Student {
  id: string;
  nim: string;
  name: string;
  program: string;
  advisor: string;
  thesisTitle: string;
  status: 'Aktif' | 'Lulus' | 'Cuti';
}

export interface Lecturer {
  id: string;
  nidn: string;
  name: string;
  title: string;
  program: string;
  role: 'Pembimbing' | 'Penguji' | 'Pembimbing & Penguji' | '-';
  guidanceCount: number;
  examiner1Count: number;
  examiner2Count: number;
  totalSchedules: number;
}

export interface AdminUser {
  name: string;
  email: string;
  role: string;
}

export interface VisibleColumns {
  date: boolean;
  time: boolean;
  type: boolean;
  room: boolean;
  studentName: boolean;
  nim: boolean;
  advisor: boolean;
  examiner: boolean;
  thesisTitle: boolean;
  invitation: boolean;
}

export interface PublicationSettings {
  isPublished: boolean;
  visibleColumns: VisibleColumns;
}
