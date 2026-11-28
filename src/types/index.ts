export type ProjectCategory = 'Jalan' | 'Jembatan' | 'Drainase' | 'Fasum';

export type ProjectStatus = 'on_track' | 'completed' | 'overdue' | 'anomaly';

export type AuditVerdict = 'match' | 'mismatch';

export interface Region {
  id: string;
  name: string;
  population: number;
  center_lat: number;
  center_lng: number;
}

export interface Project {
  id: string;
  region_id: string;
  title: string;
  category: ProjectCategory;
  contractor: string;
  funding_source: string;
  budget_rp: number;
  volume: number;
  unit: string;
  budget_absorbed_pct: number;
  physical_progress_pct: number;
  status: ProjectStatus;
  fiscal_year: number;
  start_date: string;
  end_date: string;
  lat: number;
  lng: number;
}

export interface CitizenAudit {
  id: string;
  project_id: string;
  reporter_name: string;
  photo_url: string;
  comment: string;
  verdict: AuditVerdict;
  created_at: string;
}

export interface AnomalyTrigger {
  type: 'cost' | 'absorption' | 'citizen';
  label: string;
  description: string;
  metricValue: string;
  thresholdValue: string;
}

export interface EnrichedProject extends Project {
  region_name: string;
  cost_per_unit: number;
  category_avg_cost_per_unit: number;
  computed_status: ProjectStatus;
  is_anomaly: boolean;
  anomaly_triggers: AnomalyTrigger[];
  audit_total: number;
  audit_match_count: number;
  audit_mismatch_count: number;
  audit_match_pct: number;
}
