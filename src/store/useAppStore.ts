import { create } from 'zustand';
import {
  Site, GridSquare, DiveMission, Artifact, ConservationRecord,
  EnvironmentRecord, Alert, ThreatRecord, Report, ThresholdConfig,
} from '../types';
import {
  mockSites, mockGrids, mockMissions, mockArtifacts, mockConservationRecords,
  mockEnvironmentRecords, mockAlerts, mockThreatRecords, mockReports, defaultThresholds,
} from '../data/mockData';

interface AppState {
  sites: Site[];
  grids: GridSquare[];
  missions: DiveMission[];
  artifacts: Artifact[];
  conservationRecords: ConservationRecord[];
  environmentRecords: EnvironmentRecord[];
  alerts: Alert[];
  threatRecords: ThreatRecord[];
  reports: Report[];
  thresholds: ThresholdConfig;
  selectedSiteId: string | null;
  searchKeyword: string;

  setSelectedSiteId: (id: string | null) => void;
  setSearchKeyword: (k: string) => void;
  getSiteById: (id: string) => Site | undefined;
  getGridsBySiteId: (id: string) => GridSquare[];
  getMissionsBySiteId: (id: string) => DiveMission[];
  getArtifactsBySiteId: (id: string) => Artifact[];
  getArtifactsByMissionId: (id: string) => Artifact[];
  getConservationByArtifactId: (id: string) => ConservationRecord | undefined;
  getEnvBySiteId: (id: string) => EnvironmentRecord[];
  getAlertsBySiteId: (id: string) => Alert[];
  getPendingAlertCount: () => number;
  getReportsBySiteId: (id: string, type?: 'survey' | 'annual') => Report[];
  getThreatsBySiteId: (id: string) => ThreatRecord[];
  acknowledgeAlert: (alertId: string, user: string) => void;
  resolveAlert: (alertId: string, user: string, resolution: string) => void;
  addSite: (site: Omit<Site, 'id' | 'code' | 'createdAt' | 'status'>) => Site;
  updateSite: (id: string, data: Partial<Site>) => void;
  addMission: (mission: Omit<DiveMission, 'id' | 'code' | 'createdAt' | 'status'>) => DiveMission;
  updateMission: (id: string, data: Partial<DiveMission>) => void;
  addArtifact: (artifact: Omit<Artifact, 'id' | 'code' | 'createdAt' | 'status'>) => Artifact;
  updateArtifact: (id: string, data: Partial<Artifact>) => void;
  getStats: () => {
    totalSites: number;
    totalArtifacts: number;
    activeMissions: number;
    pendingAlerts: number;
    inProgressGrids: number;
    inLabArtifacts: number;
  };
}

export const useAppStore = create<AppState>()((set, get) => ({
  sites: mockSites,
  grids: mockGrids,
  missions: mockMissions,
  artifacts: mockArtifacts,
  conservationRecords: mockConservationRecords,
  environmentRecords: mockEnvironmentRecords,
  alerts: mockAlerts,
  threatRecords: mockThreatRecords,
  reports: mockReports,
  thresholds: defaultThresholds,
  selectedSiteId: null,
  searchKeyword: '',

  setSelectedSiteId: (id) => set({ selectedSiteId: id }),
  setSearchKeyword: (k) => set({ searchKeyword: k }),

  getSiteById: (id) => get().sites.find(s => s.id === id),
  getGridsBySiteId: (id) => get().grids.filter(g => g.siteId === id),
  getMissionsBySiteId: (id) => get().missions.filter(m => m.siteId === id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  getArtifactsBySiteId: (id) => get().artifacts.filter(a => a.siteId === id),
  getArtifactsByMissionId: (id) => get().artifacts.filter(a => a.missionId === id),
  getConservationByArtifactId: (id) => get().conservationRecords.find(c => c.artifactId === id),
  getEnvBySiteId: (id) => get().environmentRecords.filter(e => e.siteId === id)
    .sort((a, b) => new Date(a.recordTime).getTime() - new Date(b.recordTime).getTime()),
  getAlertsBySiteId: (id) => get().alerts.filter(a => a.siteId === id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  getPendingAlertCount: () => get().alerts.filter(a => a.status === 'pending').length,
  getReportsBySiteId: (id, type) => {
    const list = get().reports.filter(r => r.siteId === id);
    return type ? list.filter(r => r.type === type) : list;
  },
  getThreatsBySiteId: (id) => get().threatRecords.filter(t => t.siteId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  acknowledgeAlert: (alertId, user) => set(state => ({
    alerts: state.alerts.map(a => a.id === alertId
      ? { ...a, status: 'acknowledged' as const, acknowledgedBy: user }
      : a),
  })),

  resolveAlert: (alertId, user, resolution) => set(state => ({
    alerts: state.alerts.map(a => a.id === alertId
      ? {
        ...a,
        status: 'resolved' as const,
        acknowledgedBy: a.acknowledgedBy || user,
        resolvedAt: new Date().toISOString(),
        resolution,
      } : a),
  })),

  getStats: () => {
    const s = get();
    return {
      totalSites: s.sites.length,
      totalArtifacts: s.artifacts.length,
      activeMissions: s.missions.filter(m => m.status === 'ongoing' || m.status === 'planned').length,
      pendingAlerts: s.alerts.filter(a => a.status === 'pending').length,
      inProgressGrids: s.grids.filter(g => g.status === 'in_progress').length,
      inLabArtifacts: s.artifacts.filter(a => a.status === 'in_lab').length,
    };
  },
}));
