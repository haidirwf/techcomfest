import { describe, expect, it } from 'vitest';
import type { CitizenAudit, Project, Region } from '../types';
import { evaluateProjectsWithAnomalies } from './anomaly';

const regions: Region[] = [
  { id: 'reg-1', name: 'Tembalang', population: 192000, center_lat: -7.05, center_lng: 110.44 },
];

const baseProject: Project = {
  id: 'PRJ-01',
  region_id: 'reg-1',
  title: 'Peningkatan Jalan A',
  category: 'Jalan',
  contractor: 'PT Karya',
  funding_source: 'APBD',
  budget_rp: 1_000_000_000,
  volume: 1,
  unit: 'km',
  budget_absorbed_pct: 50,
  physical_progress_pct: 50,
  status: 'on_track',
  fiscal_year: 2026,
  start_date: '2026-04-01',
  end_date: '2026-12-30',
  lat: -7.05,
  lng: 110.44,
};

describe('evaluateProjectsWithAnomalies', () => {
  it('marks normal on_track project when no thresholds are breached', () => {
    const [res] = evaluateProjectsWithAnomalies([baseProject], regions, []);
    expect(res.computed_status).toBe('on_track');
    expect(res.is_anomaly).toBe(false);
    expect(res.anomaly_triggers).toHaveLength(0);
  });

  it('detects absorption gap anomaly when budget_absorbed - physical >= 20%', () => {
    const gapProj: Project = {
      ...baseProject,
      budget_absorbed_pct: 80,
      physical_progress_pct: 55,
    };
    const [res] = evaluateProjectsWithAnomalies([gapProj], regions, []);
    expect(res.computed_status).toBe('anomaly');
    expect(res.anomaly_triggers.some((t) => t.type === 'absorption')).toBe(true);
  });

  it('detects cost mark-up anomaly when cost per unit exceeds 125% of category average', () => {
    const cheap: Project = { ...baseProject, id: 'PRJ-A', budget_rp: 1_000_000_000, volume: 1 };
    const expensive: Project = { ...baseProject, id: 'PRJ-B', budget_rp: 4_000_000_000, volume: 1 };
    const results = evaluateProjectsWithAnomalies([cheap, expensive], regions, []);
    const expRes = results.find((r) => r.id === 'PRJ-B')!;
    expect(expRes.computed_status).toBe('anomaly');
    expect(expRes.anomaly_triggers.some((t) => t.type === 'cost')).toBe(true);
  });

  it('detects citizen audit anomaly when >= 3 reports and > 60% mismatch', () => {
    const audits: CitizenAudit[] = [
      { id: 'A1', project_id: 'PRJ-01', reporter_name: 'W1', photo_url: '', comment: 'x', verdict: 'mismatch', created_at: '2026-11-01T00:00:00Z' },
      { id: 'A2', project_id: 'PRJ-01', reporter_name: 'W2', photo_url: '', comment: 'x', verdict: 'mismatch', created_at: '2026-11-02T00:00:00Z' },
      { id: 'A3', project_id: 'PRJ-01', reporter_name: 'W3', photo_url: '', comment: 'x', verdict: 'match', created_at: '2026-11-03T00:00:00Z' },
    ];
    const [res] = evaluateProjectsWithAnomalies([baseProject], regions, audits);
    expect(res.computed_status).toBe('anomaly');
    expect(res.anomaly_triggers.some((t) => t.type === 'citizen')).toBe(true);
  });

  it('marks completed when physical_progress_pct >= 100 and no anomaly', () => {
    const doneProj: Project = { ...baseProject, budget_absorbed_pct: 100, physical_progress_pct: 100 };
    const [res] = evaluateProjectsWithAnomalies([doneProj], regions, []);
    expect(res.computed_status).toBe('completed');
  });

  it('marks overdue when end_date is in the past and physical < 100 with no anomaly', () => {
    const lateProj: Project = { ...baseProject, end_date: '2026-10-01', physical_progress_pct: 85 };
    const [res] = evaluateProjectsWithAnomalies([lateProj], regions, []);
    expect(res.computed_status).toBe('overdue');
  });
});
