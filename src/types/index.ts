// ===== 核心数据类型定义 =====

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface DepthRange {
  min: number;
  max: number;
}

export type SiteType = 'wreck' | 'city' | 'port' | 'cemetery' | 'other';
export type ProtectionLevel = 'national' | 'provincial' | 'county' | 'unclassified';
export type SiteStatus = 'surveying' | 'excavating' | 'conserving' | 'archived';

export interface Site {
  id: string;
  name: string;
  code: string;
  coordinate: Coordinate;
  depthRange: DepthRange;
  era: string;
  type: SiteType;
  protectionLevel: ProtectionLevel;
  seabedType: string;
  currentFeature: string;
  gridConfig: {
    rows: number;
    cols: number;
    unitSize: number;
  };
  status: SiteStatus;
  discoveryDate: string;
  description: string;
  createdAt: string;
  photoUrl?: string;
}

export type GridStatus = 'pending' | 'in_progress' | 'completed' | 'backfilled';

export interface GridSquare {
  id: string;
  siteId: string;
  code: string;
  row: number;
  col: number;
  status: GridStatus;
  excavator?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  artifactCount: number;
}

export type DiveType = 'scuba' | 'surface_supplied' | 'saturation' | 'mixed_gas';
export type TeamRole = 'lead' | 'diver' | 'photographer' | 'safety' | 'support';
export type MissionStatus = 'planned' | 'ongoing' | 'completed' | 'cancelled';

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
}

export interface DiveMission {
  id: string;
  siteId: string;
  code: string;
  title: string;
  diveType: DiveType;
  teamMembers: TeamMember[];
  timeIn: string;
  timeOut: string;
  maxDepth: number;
  waterTemp: number;
  visibility: number;
  decoPlan: string;
  status: MissionStatus;
  notes: string;
  createdAt: string;
}

export type Disposition = 'extracted' | 'desalinating' | 'backfilled' | 'transferred';
export type ArtifactStatus = 'discovered' | 'in_lab' | 'conserved' | 'stored' | 'exhibited';

export interface Artifact {
  id: string;
  siteId: string;
  missionId: string;
  code: string;
  gridCode: string;
  depth: number;
  material: string;
  initialEra: string;
  photoIds: string[];
  photoUrl?: string;
  disposition: Disposition;
  transferTo?: string;
  extractedDate: string;
  description: string;
  status: ArtifactStatus;
  name?: string;
}

export type ConservationStepType = 'desalination' | 'cleaning' | 'reinforcement' | 'dehydration' | 'reconstruction';
export type StabilityLevel = 'stable' | 'needs_attention' | 'critical';
export type StorageType = 'thermo_hygrostat' | 'freeze_dryer' | 'glycerin_bath' | 'sealed_bag';

export interface ChemicalUsage {
  name: string;
  concentration: string;
}

export interface ConservationStep {
  id: string;
  type: ConservationStepType;
  startTime: string;
  endTime?: string;
  operator: string;
  chemicals: ChemicalUsage[];
  beforePhotos: string[];
  afterPhotos: string[];
  notes: string;
}

export interface StorageCondition {
  type: StorageType;
  temperature: number;
  humidity: number;
  cabinetCode?: string;
}

export interface ConservationRecord {
  id: string;
  artifactId: string;
  steps: ConservationStep[];
  stabilityAssessment: StabilityLevel;
  storageCondition: StorageCondition;
  inspectionCycle: number;
  lastInspection?: string;
  nextInspection: string;
}

export interface BiofoulingData {
  barnacleCoverage: number;
  algaeCoverage: number;
}

export interface EnvironmentRecord {
  id: string;
  siteId: string;
  recordTime: string;
  waterTemp: number;
  salinity: number;
  dissolvedOxygen: number;
  pH: number;
  turbidity: number;
  sedimentation: number;
  biofouling: BiofoulingData;
  notes: string;
}

export type AlertType = 'water_temp' | 'salinity' | 'do' | 'ph' | 'turbidity' | 'sedimentation' | 'biofouling' | 'threat';
export type AlertLevel = 'warn' | 'danger';
export type AlertStatus = 'pending' | 'acknowledged' | 'resolved';

export interface Alert {
  id: string;
  siteId: string;
  type: AlertType;
  level: AlertLevel;
  message: string;
  value: number;
  threshold: number;
  recordId: string;
  status: AlertStatus;
  createdAt: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolution?: string;
}

export type ThreatType = 'trawl_scratch' | 'anchor_damage' | 'pollution' | 'natural';

export interface ThreatRecord {
  id: string;
  siteId: string;
  type: ThreatType;
  date: string;
  description: string;
  impactAssessment: string;
  measures: string;
  photos: string[];
}

export type MapType = 'multibeam' | 'sidescan' | 'mosaic' | '3d_model';

export interface SurveyMap {
  name: string;
  type: MapType;
  previewUrl: string;
  downloadUrl: string;
  fileSize: string;
}

export interface Report {
  id: string;
  siteId: string;
  missionId?: string;
  type: 'survey' | 'annual';
  title: string;
  date: string;
  author: string;
  artifactList: string[];
  surveyMaps: SurveyMap[];
  summary: string;
}

export interface ThresholdConfig {
  waterTemp: { warn: number; danger: number };
  salinity: { warn: number; danger: number };
  dissolvedOxygen: { warn: number; danger: number };
  pH: { warn: [number, number]; danger: [number, number] };
  turbidity: { warn: number; danger: number };
  sedimentation: { warn: number; danger: number };
  biofouling: { warn: number; danger: number };
}
