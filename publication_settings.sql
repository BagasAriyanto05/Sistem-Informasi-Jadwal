-- ============================================
-- Tabel Pengaturan Publikasi
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Tabel publication_settings (singleton - satu baris saja)
CREATE TABLE IF NOT EXISTS publication_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_published BOOLEAN NOT NULL DEFAULT true,
  visible_columns JSONB NOT NULL DEFAULT '{
    "date": true,
    "time": true,
    "type": true,
    "room": true,
    "studentName": true,
    "nim": true,
    "advisor": true,
    "examiner": true,
    "thesisTitle": true,
    "invitation": true
  }'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger auto-update updated_at
CREATE TRIGGER update_publication_settings_updated_at
  BEFORE UPDATE ON publication_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE publication_settings ENABLE ROW LEVEL SECURITY;

-- Publik bisa baca (untuk cek apakah jadwal dipublikasikan)
CREATE POLICY "Allow public read on publication_settings"
  ON publication_settings FOR SELECT USING (true);

-- Hanya authenticated user (admin) yang bisa update
CREATE POLICY "Allow auth CRUD on publication_settings"
  ON publication_settings FOR ALL USING (auth.role() = 'authenticated');

-- Insert default row
INSERT INTO publication_settings (id, is_published, visible_columns)
VALUES (
  1,
  true,
  '{
    "date": true,
    "time": true,
    "type": true,
    "room": true,
    "studentName": true,
    "nim": true,
    "advisor": true,
    "examiner": true,
    "thesisTitle": true,
    "invitation": true
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;
