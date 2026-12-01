-- ============================================
-- SIJTA - Sistem Informasi Jadwal Tugas Akhir
-- Database Schema untuk Supabase
-- ============================================

-- 1. Tabel Dosen
CREATE TABLE IF NOT EXISTS lecturers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nidn VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(100) NOT NULL DEFAULT '',
  program VARCHAR(100) NOT NULL DEFAULT '',
  role VARCHAR(50) NOT NULL DEFAULT 'Pembimbing' CHECK (role IN ('Pembimbing', 'Penguji', 'Pembimbing & Penguji')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Mahasiswa
CREATE TABLE IF NOT EXISTS students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nim VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  program VARCHAR(100) NOT NULL DEFAULT '',
  advisor VARCHAR(255) NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Lulus', 'Cuti')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Jadwal
CREATE TABLE IF NOT EXISTS schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('Seminar Proposal', 'Ujian Sarjana')),
  room VARCHAR(100) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  nim VARCHAR(20) NOT NULL,
  advisor VARCHAR(255) NOT NULL,
  examiner1 VARCHAR(255) NOT NULL DEFAULT '',
  examiner2 VARCHAR(255) NOT NULL DEFAULT '',
  thesis_title TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Trigger untuk auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_lecturers_updated_at
  BEFORE UPDATE ON lecturers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schedules_updated_at
  BEFORE UPDATE ON schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 5. Row Level Security (RLS)
ALTER TABLE lecturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users dapat CRUD, anonymous hanya bisa SELECT
CREATE POLICY "Allow public read on lecturers" ON lecturers FOR SELECT USING (true);
CREATE POLICY "Allow auth CRUD on lecturers" ON lecturers FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow public read on students" ON students FOR SELECT USING (true);
CREATE POLICY "Allow auth CRUD on students" ON students FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow public read on schedules" ON schedules FOR SELECT USING (true);
CREATE POLICY "Allow auth CRUD on schedules" ON schedules FOR ALL USING (auth.role() = 'authenticated');

-- 6. Seed data (opsional - data contoh)
INSERT INTO lecturers (nidn, name, title, program, role) VALUES
  ('0021018001', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Lektor Kepala', 'Teknik Informatika', 'Pembimbing & Penguji'),
  ('0023056002', 'Dr. Siti Nurhaliza, M.Sc.', 'Lektor Kepala', 'Sistem Informasi', 'Pembimbing & Penguji'),
  ('0012049003', 'Ir. Andi Wijaya, M.T.', 'Lektor', 'Teknik Informatika', 'Pembimbing & Penguji'),
  ('0035078004', 'Dr. Hendra Pratama, M.Cs.', 'Lektor Kepala', 'Sistem Informasi', 'Pembimbing & Penguji'),
  ('0108091005', 'Dr. Rina Marlina, M.M.', 'Asisten Ahli', 'Sistem Informasi', 'Penguji')
ON CONFLICT (nidn) DO NOTHING;

INSERT INTO students (nim, name, program, advisor, status) VALUES
  ('2021001001', 'Ahmad Fauzi Rahman', 'Teknik Informatika', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Aktif'),
  ('2021001042', 'Putri Ayu Lestari', 'Teknik Informatika', 'Dr. Siti Nurhaliza, M.Sc.', 'Lulus'),
  ('2021001078', 'Muhammad Iqbal Hakim', 'Sistem Informasi', 'Ir. Andi Wijaya, M.T.', 'Aktif'),
  ('2021001112', 'Dewi Sartika Anggraini', 'Teknik Informatika', 'Dr. Hendra Pratama, M.Cs.', 'Lulus'),
  ('2021001156', 'Rizky Pratama Wibowo', 'Sistem Informasi', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Aktif'),
  ('2021001189', 'Nadia Kusuma Dewi', 'Teknik Informatika', 'Dr. Siti Nurhaliza, M.Sc.', 'Lulus'),
  ('2021001223', 'Fajar Nugroho Adi', 'Sistem Informasi', 'Ir. Andi Wijaya, M.T.', 'Cuti'),
  ('2021001267', 'Salsabila Putri Maharani', 'Teknik Informatika', 'Dr. Hendra Pratama, M.Cs.', 'Aktif')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO schedules (date, start_time, end_time, type, room, student_name, nim, advisor, examiner1, examiner2, thesis_title) VALUES
  ('2026-11-18', '08:00', '10:00', 'Seminar Proposal', 'A-101', 'Ahmad Fauzi Rahman', '2021001001', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Dr. Siti Nurhaliza, M.Sc.', 'Ir. Andi Wijaya, M.T.', 'Implementasi Deep Learning untuk Klasifikasi Citra Retina pada Deteksi Dini Diabetic Retinopathy'),
  ('2026-11-18', '10:15', '12:15', 'Ujian Sarjana', 'B-201', 'Putri Ayu Lestari', '2021001042', 'Dr. Siti Nurhaliza, M.Sc.', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Dr. Hendra Pratama, M.Cs.', 'Sistem Informasi Geografis Pemetaan Zona Risiko Banjir Berbasis IoT dan Web GIS'),
  ('2026-11-19', '09:00', '11:00', 'Seminar Proposal', 'A-102', 'Muhammad Iqbal Hakim', '2021001078', 'Ir. Andi Wijaya, M.T.', 'Dr. Hendra Pratama, M.Cs.', 'Dr. Siti Nurhaliza, M.Sc.', 'Analisis Sentimen Media Sosial pada Pemilihan Umum Menggunakan Algoritma Naive Bayes dan SVM'),
  ('2026-11-19', '13:00', '15:00', 'Ujian Sarjana', 'C-301', 'Dewi Sartika Anggraini', '2021001112', 'Dr. Hendra Pratama, M.Cs.', 'Ir. Andi Wijaya, M.T.', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Pengembangan Aplikasi Mobile E-Commerce UMKM Berbasis Progressive Web App dengan Integrasi Payment Gateway'),
  ('2026-11-20', '08:30', '10:30', 'Seminar Proposal', 'Lab. Komputasi', 'Rizky Pratama Wibowo', '2021001156', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Dr. Siti Nurhaliza, M.Sc.', 'Ir. Andi Wijaya, M.T.', 'Optimasi Rute Kendaraan Pengiriman Logistik Menggunakan Algoritma Genetika dan Simulated Annealing'),
  ('2026-11-20', '11:00', '13:00', 'Ujian Sarjana', 'Ruang Sidang Lt. 3', 'Nadia Kusuma Dewi', '2021001189', 'Dr. Siti Nurhaliza, M.Sc.', 'Dr. Hendra Pratama, M.Cs.', 'Dr. Ir. Bambang Suryanto, M.Kom.', 'Perancangan Sistem Rekomendasi Pembelajaran Personalisasi Menggunakan Collaborative Filtering pada Platform LMS')
;
