-- ============================================
-- Tabel Admin Users untuk manajemen pengguna
-- ============================================

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'Admin' CHECK (role IN ('Admin', 'Operator', 'Viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on admin_users" ON admin_users FOR SELECT USING (true);
CREATE POLICY "Allow auth CRUD on admin_users" ON admin_users FOR ALL USING (auth.role() = 'authenticated');

-- Trigger updated_at (opsional, tabel ini tidak punya updated_at)
