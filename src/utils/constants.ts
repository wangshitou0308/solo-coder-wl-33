import {
  SiteType,
  ProtectionLevel,
  SiteStatus,
  GridStatus,
  DiveType,
  TeamRole,
  MissionStatus,
  Disposition,
  ArtifactStatus,
  ConservationStepType,
  StabilityLevel,
  StorageType,
  AlertType,
  AlertLevel,
  ThreatType,
  MapType,
} from '../types';

// ===== 标签映射 =====
export const siteTypeLabels: Record<SiteType, string> = {
  wreck: '沉船遗址',
  city: '水下古城',
  port: '古港遗址',
  cemetery: '水下墓葬',
  other: '其他遗址',
};

export const siteTypeColors: Record<SiteType, string> = {
  wreck: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  city: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  port: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  cemetery: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  other: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export const protectionLevelLabels: Record<ProtectionLevel, string> = {
  national: '全国重点文物保护单位',
  provincial: '省级文物保护单位',
  county: '市县级文物保护单位',
  unclassified: '未核定保护级别',
};

export const protectionLevelColors: Record<ProtectionLevel, string> = {
  national: 'bg-red-500/20 text-red-300 border-red-500/30',
  provincial: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  county: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  unclassified: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

export const siteStatusLabels: Record<SiteStatus, string> = {
  surveying: '初步调查',
  excavating: '发掘中',
  conserving: '保护阶段',
  archived: '已归档',
};

export const siteStatusColors: Record<SiteStatus, string> = {
  surveying: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  excavating: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  conserving: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  archived: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

export const gridStatusLabels: Record<GridStatus, string> = {
  pending: '未发掘',
  in_progress: '进行中',
  completed: '已完成',
  backfilled: '已回填',
};

export const gridStatusBgColors: Record<GridStatus, string> = {
  pending: 'bg-grid-pending',
  in_progress: 'bg-grid-progress',
  completed: 'bg-grid-completed',
  backfilled: 'bg-grid-backfilled',
};

export const gridStatusBorderColors: Record<GridStatus, string> = {
  pending: 'border-grid-pending/50',
  in_progress: 'border-grid-progress/50',
  completed: 'border-grid-completed/50',
  backfilled: 'border-grid-backfilled/50',
};

export const diveTypeLabels: Record<DiveType, string> = {
  scuba: '水肺潜水',
  surface_supplied: '水面供气潜水',
  saturation: '饱和潜水',
  mixed_gas: '混合气潜水',
};

export const teamRoleLabels: Record<TeamRole, string> = {
  lead: '领队潜水员',
  diver: '潜水员',
  photographer: '水下摄影师',
  safety: '安全员',
  support: '支援人员',
};

export const teamRoleColors: Record<TeamRole, string> = {
  lead: 'bg-red-500/20 text-red-300',
  diver: 'bg-cyan-500/20 text-cyan-300',
  photographer: 'bg-purple-500/20 text-purple-300',
  safety: 'bg-yellow-500/20 text-yellow-300',
  support: 'bg-gray-500/20 text-gray-300',
};

export const missionStatusLabels: Record<MissionStatus, string> = {
  planned: '已计划',
  ongoing: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

export const missionStatusColors: Record<MissionStatus, string> = {
  planned: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  ongoing: 'bg-green-500/20 text-green-300 border-green-500/30',
  completed: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export const dispositionLabels: Record<Disposition, string> = {
  extracted: '已提取',
  desalinating: '脱盐中',
  backfilled: '已回填',
  transferred: '已转运',
};

export const dispositionColors: Record<Disposition, string> = {
  extracted: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  desalinating: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  backfilled: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  transferred: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
};

export const artifactStatusLabels: Record<ArtifactStatus, string> = {
  discovered: '已发现',
  in_lab: '实验室处理中',
  conserved: '已保护',
  stored: '已入库',
  exhibited: '已展出',
};

export const artifactStatusColors: Record<ArtifactStatus, string> = {
  discovered: 'bg-yellow-500/20 text-yellow-300',
  in_lab: 'bg-blue-500/20 text-blue-300',
  conserved: 'bg-green-500/20 text-green-300',
  stored: 'bg-gray-500/20 text-gray-300',
  exhibited: 'bg-purple-500/20 text-purple-300',
};

export const conservationStepLabels: Record<ConservationStepType, string> = {
  desalination: '脱盐处理',
  cleaning: '清洗清洁',
  reinforcement: '加固处理',
  dehydration: '脱水处理',
  reconstruction: '拼对修复',
};

export const conservationStepIcons: Record<ConservationStepType, string> = {
  desalination: 'droplets',
  cleaning: 'sparkles',
  reinforcement: 'shield',
  dehydration: 'wind',
  reconstruction: 'puzzle',
};

export const stabilityLabels: Record<StabilityLevel, string> = {
  stable: '状态稳定',
  needs_attention: '需关注',
  critical: '情况危急',
};

export const stabilityColors: Record<StabilityLevel, string> = {
  stable: 'text-success',
  needs_attention: 'text-warning',
  critical: 'text-danger',
};

export const storageTypeLabels: Record<StorageType, string> = {
  thermo_hygrostat: '恒温恒湿柜',
  freeze_dryer: '冷冻干燥',
  glycerin_bath: '甘油浸泡',
  sealed_bag: '密封袋保存',
};

export const alertTypeLabels: Record<AlertType, string> = {
  water_temp: '水温异常',
  salinity: '盐度异常',
  do: '溶解氧异常',
  ph: 'pH值异常',
  turbidity: '浊度异常',
  sedimentation: '冲淤变化异常',
  biofouling: '生物附着严重',
  threat: '人为侵害威胁',
};

export const alertLevelLabels: Record<AlertLevel, string> = {
  warn: '警告',
  danger: '危险',
};

export const alertLevelColors: Record<AlertLevel, string> = {
  warn: 'bg-warning/20 text-warning border-warning/30',
  danger: 'bg-danger/20 text-danger border-danger/30',
};

export const threatTypeLabels: Record<ThreatType, string> = {
  trawl_scratch: '拖网刮擦',
  anchor_damage: '锚害损伤',
  pollution: '环境污染',
  natural: '自然因素',
};

export const mapTypeLabels: Record<MapType, string> = {
  multibeam: '多波束测深图',
  sidescan: '侧扫声呐图',
  mosaic: '水下摄影拼接图',
  '3d_model': '三维建模文件',
};
