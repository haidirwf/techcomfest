import { SEED_AUDITS, SEED_PROJECTS, SEED_REGIONS } from '../data/seed';
import { evaluateProjectsWithAnomalies } from '../lib/anomaly';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CitizenAudit, EnrichedProject, Project, Region } from '../types';

const STORAGE_PROJECTS_KEY = 'ruangpantau_projects_v1';
const STORAGE_AUDITS_KEY = 'ruangpantau_audits_v1';
const STORAGE_ADMIN_KEY = 'ruangpantau_demo_admin_v1';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchAllData(): Promise<{
  regions: Region[];
  projects: EnrichedProject[];
  rawProjects: Project[];
  audits: CitizenAudit[];
}> {
  if (isSupabaseConfigured && supabase) {
    const [regRes, projRes, auditRes] = await Promise.all([
      supabase.from('regions').select('*').order('name'),
      supabase.from('projects').select('*').order('id'),
      supabase.from('citizen_audits').select('*').order('created_at', { ascending: false }),
    ]);

    if (!regRes.error && !projRes.error && !auditRes.error) {
      const regions = (regRes.data ?? []) as Region[];
      const rawProjects = (projRes.data ?? []) as Project[];
      const audits = (auditRes.data ?? []) as CitizenAudit[];
      return {
        regions,
        rawProjects,
        audits,
        projects: evaluateProjectsWithAnomalies(rawProjects, regions, audits),
      };
    }
  }

  const regions = SEED_REGIONS;
  const rawProjects = readLocal<Project[]>(STORAGE_PROJECTS_KEY, SEED_PROJECTS);
  const audits = readLocal<CitizenAudit[]>(STORAGE_AUDITS_KEY, SEED_AUDITS);

  return {
    regions,
    rawProjects,
    audits,
    projects: evaluateProjectsWithAnomalies(rawProjects, regions, audits),
  };
}

export async function createProject(
  input: Omit<Project, 'id'>
): Promise<Project> {
  const newProject: Project = {
    ...input,
    id: `PRJ-SMG-${String(Date.now()).slice(-4)}`,
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .insert(newProject)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Project;
  }

  const current = readLocal<Project[]>(STORAGE_PROJECTS_KEY, SEED_PROJECTS);
  const updated = [newProject, ...current];
  writeLocal(STORAGE_PROJECTS_KEY, updated);
  return newProject;
}

export async function updateProject(
  id: string,
  patch: Partial<Project>
): Promise<Project> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Project;
  }

  const current = readLocal<Project[]>(STORAGE_PROJECTS_KEY, SEED_PROJECTS);
  let updatedItem: Project | null = null;
  const next = current.map((p) => {
    if (p.id === id) {
      updatedItem = { ...p, ...patch };
      return updatedItem;
    }
    return p;
  });
  if (!updatedItem) throw new Error('Proyek tidak ditemukan');
  writeLocal(STORAGE_PROJECTS_KEY, next);
  return updatedItem;
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const current = readLocal<Project[]>(STORAGE_PROJECTS_KEY, SEED_PROJECTS);
  writeLocal(
    STORAGE_PROJECTS_KEY,
    current.filter((p) => p.id !== id)
  );
}

const ALLOWED_AUDIT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AUDIT_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadAuditPhoto(file: File): Promise<string> {
  if (!ALLOWED_AUDIT_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_AUDIT_IMAGE_BYTES) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('audit-photos')
      .upload(fileName, file, { upsert: false });

    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('audit-photos').getPublicUrl(fileName);
    return data.publicUrl;
  }

  // Local fallback: convert image to data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file foto'));
    reader.readAsDataURL(file);
  });
}

export async function submitCitizenAudit(input: {
  project_id: string;
  reporter_name: string;
  photo_url: string;
  comment: string;
  verdict: 'match' | 'mismatch';
}): Promise<CitizenAudit> {
  const audit: CitizenAudit = {
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    project_id: input.project_id,
    reporter_name: input.reporter_name.trim() || 'Anonim',
    photo_url: input.photo_url,
    comment: input.comment.trim(),
    verdict: input.verdict,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('citizen_audits')
      .insert(audit)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CitizenAudit;
  }

  const current = readLocal<CitizenAudit[]>(STORAGE_AUDITS_KEY, SEED_AUDITS);
  const updated = [audit, ...current];
  writeLocal(STORAGE_AUDITS_KEY, updated);
  return audit;
}

export async function deleteCitizenAudit(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('citizen_audits').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const current = readLocal<CitizenAudit[]>(STORAGE_AUDITS_KEY, SEED_AUDITS);
  writeLocal(
    STORAGE_AUDITS_KEY,
    current.filter((a) => a.id !== id)
  );
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ email: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    return { email: data.user?.email ?? email };
  }

  // Demo mode authentication
  if (email.trim() && password.length >= 6) {
    const session = { email: email.trim() };
    writeLocal(STORAGE_ADMIN_KEY, session);
    return session;
  }
  throw new Error('Email harus diisi dan kata sandi minimal 6 karakter');
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(STORAGE_ADMIN_KEY);
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user?.email) {
      return { email: data.session.user.email };
    }
    return null;
  }
  return readLocal<{ email: string } | null>(STORAGE_ADMIN_KEY, null);
}

export function resetDemoData(): void {
  localStorage.removeItem(STORAGE_PROJECTS_KEY);
  localStorage.removeItem(STORAGE_AUDITS_KEY);
}
