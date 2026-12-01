import type { ScheduleItem, Student, Lecturer } from "@/types";

export const seminarTypes: Array<ScheduleItem["type"]> = [
  "Seminar Proposal",
  "Ujian Sarjana",
];

export const classRooms: string[] = [
  "Segera dialokasikan",
  "Lab. Komputasi",
  "Ruang Sidang Lt. 1",
  "Ruang Sidang Lt. 2",
  "Ruang Sidang Lt. 3",
];

export const scheduleData: ScheduleItem[] = [
  {
    id: "sch-001",
    date: "2026-11-18",
    startTime: "08:00",
    endTime: "10:00",
    type: "Seminar Proposal",
    room: "A-101",
    studentName: "Ahmad Fauzi Rahman",
    nim: "2021001001",
    advisor: "Dr. Ir. Bambang Suryanto, M.Kom.",
    examiner1: "Dr. Siti Nurhaliza, M.Sc.",
    examiner2: "Ir. Andi Wijaya, M.T.",
    thesisTitle:
      "Implementasi Deep Learning untuk Klasifikasi Citra Retina pada Deteksi Dini Diabetic Retinopathy",
  },
  {
    id: "sch-002",
    date: "2026-11-18",
    startTime: "10:15",
    endTime: "12:15",
    type: "Ujian Sarjana",
    room: "B-201",
    studentName: "Putri Ayu Lestari",
    nim: "2021001042",
    advisor: "Dr. Siti Nurhaliza, M.Sc.",
    examiner1: "Dr. Ir. Bambang Suryanto, M.Kom.",
    examiner2: "Dr. Hendra Pratama, M.Cs.",
    thesisTitle:
      "Sistem Informasi Geografis Pemetaan Zona Risiko Banjir Berbasis IoT dan Web GIS",
  },
  {
    id: "sch-003",
    date: "2026-11-19",
    startTime: "09:00",
    endTime: "11:00",
    type: "Seminar Proposal",
    room: "A-102",
    studentName: "Muhammad Iqbal Hakim",
    nim: "2021001078",
    advisor: "Ir. Andi Wijaya, M.T.",
    examiner1: "Dr. Hendra Pratama, M.Cs.",
    examiner2: "Dr. Siti Nurhaliza, M.Sc.",
    thesisTitle:
      "Analisis Sentimen Media Sosial pada Pemilihan Umum Menggunakan Algoritma Naive Bayes dan SVM",
  },
  {
    id: "sch-004",
    date: "2026-11-19",
    startTime: "13:00",
    endTime: "15:00",
    type: "Ujian Sarjana",
    room: "C-301",
    studentName: "Dewi Sartika Anggraini",
    nim: "2021001112",
    advisor: "Dr. Hendra Pratama, M.Cs.",
    examiner1: "Ir. Andi Wijaya, M.T.",
    examiner2: "Dr. Ir. Bambang Suryanto, M.Kom.",
    thesisTitle:
      "Pengembangan Aplikasi Mobile E-Commerce UMKM Berbasis Progressive Web App dengan Integrasi Payment Gateway",
  },
  {
    id: "sch-005",
    date: "2026-11-20",
    startTime: "08:30",
    endTime: "10:30",
    type: "Seminar Proposal",
    room: "Lab. Komputasi",
    studentName: "Rizky Pratama Wibowo",
    nim: "2021001156",
    advisor: "Dr. Ir. Bambang Suryanto, M.Kom.",
    examiner1: "Dr. Siti Nurhaliza, M.Sc.",
    examiner2: "Ir. Andi Wijaya, M.T.",
    thesisTitle:
      "Optimasi Rute Kendaraan Pengiriman Logistik Menggunakan Algoritma Genetika dan Simulated Annealing",
  },
  {
    id: "sch-006",
    date: "2026-11-20",
    startTime: "11:00",
    endTime: "13:00",
    type: "Ujian Sarjana",
    room: "Ruang Sidang Lt. 3",
    studentName: "Nadia Kusuma Dewi",
    nim: "2021001189",
    advisor: "Dr. Siti Nurhaliza, M.Sc.",
    examiner1: "Dr. Hendra Pratama, M.Cs.",
    examiner2: "Dr. Ir. Bambang Suryanto, M.Kom.",
    thesisTitle:
      "Perancangan Sistem Rekomendasi Pembelajaran Personalisasi Menggunakan Collaborative Filtering pada Platform LMS",
  },
  {
    id: "sch-007",
    date: "2026-11-21",
    startTime: "09:30",
    endTime: "11:30",
    type: "Seminar Proposal",
    room: "B-202",
    studentName: "Fajar Nugroho Adi",
    nim: "2021001223",
    advisor: "Ir. Andi Wijaya, M.T.",
    examiner1: "Dr. Hendra Pratama, M.Cs.",
    examiner2: "Dr. Siti Nurhaliza, M.Sc.",
    thesisTitle:
      "Deteksi Intrusi pada Jaringan Komputer Menggunakan Machine Learning dengan Pendekatan Ensemble Learning",
  },
  {
    id: "sch-008",
    date: "2026-11-21",
    startTime: "14:00",
    endTime: "16:00",
    type: "Ujian Sarjana",
    room: "A-101",
    studentName: "Salsabila Putri Maharani",
    nim: "2021001267",
    advisor: "Dr. Hendra Pratama, M.Cs.",
    examiner1: "Dr. Ir. Bambang Suryanto, M.Kom.",
    examiner2: "Ir. Andi Wijaya, M.T.",
    thesisTitle:
      "Implementasi Blockchain untuk Keamanan dan Integritas Data Rekam Medis Elektronik",
  },
  {
    id: "sch-009",
    date: "2026-11-22",
    startTime: "08:00",
    endTime: "10:00",
    type: "Seminar Proposal",
    room: "C-301",
    studentName: "Bayu Setiawan Permana",
    nim: "2021001301",
    advisor: "Dr. Ir. Bambang Suryanto, M.Kom.",
    examiner1: "Dr. Siti Nurhaliza, M.Sc.",
    examiner2: "Ir. Andi Wijaya, M.T.",
    thesisTitle:
      "Pengembangan Chatbot Pelayanan Akademik Berbasis Natural Language Processing dan Large Language Model",
  },
  {
    id: "sch-010",
    date: "2026-11-22",
    startTime: "10:30",
    endTime: "12:30",
    type: "Ujian Sarjana",
    room: "Lab. Komputasi",
    studentName: "Indira Permata Sari",
    nim: "2021001334",
    advisor: "Dr. Siti Nurhaliza, M.Sc.",
    examiner1: "Dr. Hendra Pratama, M.Cs.",
    examiner2: "Dr. Ir. Bambang Suryanto, M.Kom.",
    thesisTitle:
      "Sistem Prediksi Ketahanan Pangan Berbasis Time Series Forecasting Menggunakan Model LSTM dan ARIMA",
  },
];

export const studentsData: Student[] = [
  {
    id: "std-001",
    nim: "2021001001",
    name: "Ahmad Fauzi Rahman",
    program: "Teknik Informatika",
    advisor: "Dr. Ir. Bambang Suryanto, M.Kom.",
    status: "Aktif",
  },
  {
    id: "std-002",
    nim: "2021001042",
    name: "Putri Ayu Lestari",
    program: "Teknik Informatika",
    advisor: "Dr. Siti Nurhaliza, M.Sc.",
    status: "Lulus",
  },
  {
    id: "std-003",
    nim: "2021001078",
    name: "Muhammad Iqbal Hakim",
    program: "Sistem Informasi",
    advisor: "Ir. Andi Wijaya, M.T.",
    status: "Aktif",
  },
  {
    id: "std-004",
    nim: "2021001112",
    name: "Dewi Sartika Anggraini",
    program: "Teknik Informatika",
    advisor: "Dr. Hendra Pratama, M.Cs.",
    status: "Lulus",
  },
  {
    id: "std-005",
    nim: "2021001156",
    name: "Rizky Pratama Wibowo",
    program: "Sistem Informasi",
    advisor: "Dr. Ir. Bambang Suryanto, M.Kom.",
    status: "Aktif",
  },
  {
    id: "std-006",
    nim: "2021001189",
    name: "Nadia Kusuma Dewi",
    program: "Teknik Informatika",
    advisor: "Dr. Siti Nurhaliza, M.Sc.",
    status: "Lulus",
  },
  {
    id: "std-007",
    nim: "2021001223",
    name: "Fajar Nugroho Adi",
    program: "Sistem Informasi",
    advisor: "Ir. Andi Wijaya, M.T.",
    status: "Cuti",
  },
  {
    id: "std-008",
    nim: "2021001267",
    name: "Salsabila Putri Maharani",
    program: "Teknik Informatika",
    advisor: "Dr. Hendra Pratama, M.Cs.",
    status: "Aktif",
  },
];

export const lecturersData: Lecturer[] = [
  {
    id: "lec-001",
    nidn: "0021018001",
    name: "Dr. Ir. Bambang Suryanto, M.Kom.",
    title: "Lektor Kepala",
    program: "Teknik Informatika",
    role: "Pembimbing & Penguji",
    totalSchedules: 6,
  },
  {
    id: "lec-002",
    nidn: "0023056002",
    name: "Dr. Siti Nurhaliza, M.Sc.",
    title: "Lektor Kepala",
    program: "Sistem Informasi",
    role: "Pembimbing & Penguji",
    totalSchedules: 5,
  },
  {
    id: "lec-003",
    nidn: "0012049003",
    name: "Ir. Andi Wijaya, M.T.",
    title: "Lektor",
    program: "Teknik Informatika",
    role: "Pembimbing & Penguji",
    totalSchedules: 4,
  },
  {
    id: "lec-004",
    nidn: "0035078004",
    name: "Dr. Hendra Pratama, M.Cs.",
    title: "Lektor Kepala",
    program: "Sistem Informasi",
    role: "Pembimbing & Penguji",
    totalSchedules: 5,
  },
  {
    id: "lec-005",
    nidn: "0108091005",
    name: "Dr. Rina Marlina, M.M.",
    title: "Asisten Ahli",
    program: "Sistem Informasi",
    role: "Penguji",
    totalSchedules: 2,
  },
];

export const programStudyOptions: string[] = [
  "Teknik Informatika",
  "Teknik Industri",
  "Teknik Elektro",
  "Kecerdasan Buata",
  "Magister Teknologi Informasi",
  "Magister Teknik Elektro",
  "Magister Teknik Industri Manajement",
  "Doktor Teknik Elektro",
  "test update push"
];

export const formatDateID = (isoDate: string): string => {
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const d = new Date(isoDate + "T00:00:00");
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatDateShortID = (isoDate: string): string => {
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const d = new Date(isoDate + "T00:00:00");
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};
