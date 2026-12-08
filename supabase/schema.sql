-- RuangPantau Database Schema & RLS Policies (Supabase PostgreSQL)

-- 1. Regions Table
CREATE TABLE IF NOT EXISTS regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  population INTEGER NOT NULL DEFAULT 0,
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL
);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  region_id TEXT NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Jalan', 'Jembatan', 'Drainase', 'Fasum')),
  contractor TEXT NOT NULL,
  funding_source TEXT NOT NULL DEFAULT 'APBD Kota Semarang',
  budget_rp BIGINT NOT NULL CHECK (budget_rp >= 0),
  volume NUMERIC NOT NULL CHECK (volume > 0),
  unit TEXT NOT NULL,
  budget_absorbed_pct INTEGER NOT NULL CHECK (budget_absorbed_pct BETWEEN 0 AND 100),
  physical_progress_pct INTEGER NOT NULL CHECK (physical_progress_pct BETWEEN 0 AND 100),
  status TEXT NOT NULL CHECK (status IN ('on_track', 'completed', 'overdue', 'anomaly')),
  fiscal_year INTEGER NOT NULL DEFAULT 2026,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Citizen Audits Table
CREATE TABLE IF NOT EXISTS citizen_audits (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  reporter_name TEXT NOT NULL DEFAULT 'Anonim',
  photo_url TEXT NOT NULL,
  comment TEXT NOT NULL,
  verdict TEXT NOT NULL CHECK (verdict IN ('match', 'mismatch')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE citizen_audits ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public can read regions"
  ON regions FOR SELECT USING (true);

CREATE POLICY "Public can read projects"
  ON projects FOR SELECT USING (true);

CREATE POLICY "Public can read citizen_audits"
  ON citizen_audits FOR SELECT USING (true);

-- Public Insert Policy for Citizen Audits
CREATE POLICY "Public can submit citizen_audits"
  ON citizen_audits FOR INSERT WITH CHECK (true);

-- Authenticated Admin Write Policies for Projects
CREATE POLICY "Admins can insert projects"
  ON projects FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Admins can update projects"
  ON projects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admins can delete projects"
  ON projects FOR DELETE TO authenticated USING (true);

CREATE POLICY "Admins can delete citizen_audits"
  ON citizen_audits FOR DELETE TO authenticated USING (true);

-- Storage Bucket for Audit Photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('audit-photos', 'audit-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view audit photos"
  ON storage.objects FOR SELECT USING (bucket_id = 'audit-photos');

CREATE POLICY "Public can upload audit photos"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'audit-photos');
