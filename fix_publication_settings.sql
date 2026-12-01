-- Fix RLS policies for publication_settings table
-- Run this in Supabase SQL Editor

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read access" ON publication_settings;
DROP POLICY IF EXISTS "Allow authenticated insert" ON publication_settings;
DROP POLICY IF EXISTS "Allow authenticated update" ON publication_settings;
DROP POLICY IF EXISTS "Allow authenticated delete" ON publication_settings;

-- Make sure RLS is enabled
ALTER TABLE publication_settings ENABLE ROW LEVEL SECURITY;

-- Allow ANYONE (including anon/public) to read
CREATE POLICY "Allow public read access"
  ON publication_settings
  FOR SELECT
  TO public
  USING (true);

-- Allow anon and authenticated to insert
CREATE POLICY "Allow all insert"
  ON publication_settings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anon and authenticated to update
CREATE POLICY "Allow all update"
  ON publication_settings
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Allow anon and authenticated to delete
CREATE POLICY "Allow all delete"
  ON publication_settings
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- Verify the default row exists
INSERT INTO publication_settings (id, is_published, visible_columns)
VALUES (
  1,
  true,
  '{"date":true,"time":true,"type":true,"room":true,"studentName":true,"nim":true,"advisor":true,"examiner":true,"thesisTitle":true,"invitation":true}'::jsonb
)
ON CONFLICT (id) DO NOTHING;
