import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createProject as apiCreateProject,
  deleteCitizenAudit as apiDeleteCitizenAudit,
  deleteProject as apiDeleteProject,
  fetchAllData,
  resetDemoData as apiResetDemoData,
  submitCitizenAudit as apiSubmitCitizenAudit,
  updateProject as apiUpdateProject,
} from '../services/dataService';
import type { CitizenAudit, EnrichedProject, Project, Region } from '../types';

interface DataContextValue {
  regions: Region[];
  projects: EnrichedProject[];
  audits: CitizenAudit[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addProject: (input: Omit<Project, 'id'>) => Promise<Project>;
  editProject: (id: string, patch: Partial<Project>) => Promise<Project>;
  removeProject: (id: string) => Promise<void>;
  addCitizenAudit: (input: {
    project_id: string;
    reporter_name: string;
    photo_url: string;
    comment: string;
    verdict: 'match' | 'mismatch';
  }) => Promise<CitizenAudit>;
  removeCitizenAudit: (id: string) => Promise<void>;
  resetDemo: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [regions, setRegions] = useState<Region[]>([]);
  const [projects, setProjects] = useState<EnrichedProject[]>([]);
  const [audits, setAudits] = useState<CitizenAudit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchAllData();
      setRegions(data.regions);
      setProjects(data.projects);
      setAudits(data.audits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addProject = async (input: Omit<Project, 'id'>) => {
    const created = await apiCreateProject(input);
    await refresh();
    return created;
  };

  const editProject = async (id: string, patch: Partial<Project>) => {
    const updated = await apiUpdateProject(id, patch);
    await refresh();
    return updated;
  };

  const removeProject = async (id: string) => {
    await apiDeleteProject(id);
    await refresh();
  };

  const addCitizenAudit = async (input: {
    project_id: string;
    reporter_name: string;
    photo_url: string;
    comment: string;
    verdict: 'match' | 'mismatch';
  }) => {
    const created = await apiSubmitCitizenAudit(input);
    await refresh();
    return created;
  };

  const removeCitizenAudit = async (id: string) => {
    await apiDeleteCitizenAudit(id);
    await refresh();
  };

  const resetDemo = async () => {
    apiResetDemoData();
    await refresh();
  };

  return (
    <DataContext.Provider
      value={{
        regions,
        projects,
        audits,
        loading,
        error,
        refresh,
        addProject,
        editProject,
        removeProject,
        addCitizenAudit,
        removeCitizenAudit,
        resetDemo,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
