import { useState, useMemo, useEffect } from 'react';
import {
  FlaskConical, Droplets, Sparkles, Shield, Wind, Puzzle,
  ClipboardList, Package, Calendar, User, ChevronRight,
  ArrowUpRight, ArrowDownRight, CheckCircle, Clock, AlertTriangle,
  Thermometer, Snowflake, Beaker, Archive, Eye, Download,
  LayoutGrid, Table, Boxes
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  conservationStepLabels, conservationStepIcons, storageTypeLabels,
  stabilityLabels, stabilityColors, artifactStatusLabels, artifactStatusColors,
  siteTypeLabels, siteTypeColors
} from '../utils/constants';
import {
  cn, formatDate, formatDateTime, formatNumber, calcDuration,
  daysUntil, truncateText
} from '../utils/format';
import { Tabs, DataField, Modal } from '../components/ui/Popover';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import type { ConservationStepType, StorageType } from '../types';

const STEP_ORDER: ConservationStepType[] = [
  'desalination', 'cleaning', 'reinforcement', 'dehydration', 'reconstruction'
];

const STEP_ICONS: Record<ConservationStepType, any> = {
  desalination: Droplets,
  cleaning: Sparkles,
  reinforcement: Shield,
  dehydration: Wind,
  reconstruction: Puzzle
};

const STEP_COLORS: Record<ConservationStepType, string> = {
  desalination: '#00b8d4',
  cleaning: '#4ecdc4',
  reinforcement: '#ffd93d',
  dehydration: '#a78bfa',
  reconstruction: '#ff6b6b'
};

const PIE_COLORS = ['#00b8d4', '#4ecdc4', '#ffd93d', '#a78bfa', '#ff6b6b', '#64b5f6'];

const StatCard = ({
  icon: Icon, value, label, trend, trendUp, color, borderColor,
}: {
  icon: any;
  value: number | string;
  label: string;
  trend?: string;
  trendUp?: boolean;
  color: string;
  borderColor: string;
}) => (
  <div className="stat-card group" style={{ borderLeftColor: borderColor }}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</p>
        <p className={cn('text-3xl font-bold mt-2 animate-count font-serif', color)}>{value}</p>
      </div>
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shadow-md"
        style={{ background: `linear-gradient(135deg, ${borderColor}33, ${borderColor}11)` }}
      >
        <Icon className="w-5 h-5" style={{ color: borderColor }} strokeWidth={1.8} />
      </div>
    </div>
    {trend && (
      <div className="mt-3 pt-3 border-t border-border/40 flex items-center gap-1 text-xs">
        {trendUp ? (
          <ArrowUpRight className="w-3.5 h-3.5 text-success" />
        ) : (
          <ArrowDownRight className="w-3.5 h-3.5 text-danger" />
        )}
        <span className={cn(trendUp ? 'text-success' : 'text-danger')}>{trend}</span>
        <span className="text-text-muted">较上周</span>
      </div>
    )}
  </div>
);

const deepSeaTooltipStyle = {
  contentStyle: {
    background: 'rgba(19,47,76,0.95)',
    border: '1px solid rgba(0,184,212,0.3)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e3f2fd',
  },
  labelStyle: { color: '#90caf9' }
};

const LabCenter = () => {
  const artifacts = useAppStore(s => s.artifacts);
  const conservationRecords = useAppStore(s => s.conservationRecords);
  const sites = useAppStore(s => s.sites);
  const getConservationByArtifactId = useAppStore(s => s.getConservationByArtifactId);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('workbench');
  const [selectedArtifact, setSelectedArtifact] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const inLabArtifacts = useMemo(() =>
    artifacts.filter(a => a.status === 'in_lab' || a.status === 'conserved'),
    [artifacts]
  );

  const stats = useMemo(() => {
    const inProcessing = conservationRecords.filter(c =>
      c.steps.some(s => !s.endTime)
    ).length;
    const completed = artifacts.filter(a => a.status === 'conserved' || a.status === 'stored').length;
    const toInspect = conservationRecords.filter(c => {
      const d = daysUntil(c.nextInspection);
      return d >= 0 && d <= 7;
    }).length;
    const inDesalination = conservationRecords.filter(c =>
      c.steps.find(s => s.type === 'desalination' && !s.endTime)
    ).length;
    const inRepair = conservationRecords.filter(c =>
      c.steps.find(s => (s.type === 'reinforcement' || s.type === 'reconstruction') && !s.endTime)
    ).length;
    const stable = conservationRecords.filter(c => c.stabilityAssessment === 'stable').length;
    return { inProcessing, completed, toInspect, inDesalination, inRepair, stable };
  }, [artifacts, conservationRecords]);

  const kanbanData = useMemo(() => {
    const result: Record<ConservationStepType, Array<{
      artifactId: string;
      code: string;
      name?: string;
      photoUrl?: string;
      startTime: string;
      progress: number;
      operator: string;
      stability: string;
    }>> = {
      desalination: [],
      cleaning: [],
      reinforcement: [],
      dehydration: [],
      reconstruction: []
    };

    conservationRecords.forEach(rec => {
      const currentStep = rec.steps.find(s => !s.endTime);
      if (!currentStep) return;
      const artifact = artifacts.find(a => a.id === rec.artifactId);
      if (!artifact) return;
      const totalSteps = 5;
      const stepIdx = STEP_ORDER.indexOf(currentStep.type);
      const progress = Math.round(((stepIdx + 0.6) / totalSteps) * 100);
      result[currentStep.type].push({
        artifactId: artifact.id,
        code: artifact.code,
        name: artifact.name,
        photoUrl: artifact.photoUrl,
        startTime: currentStep.startTime,
        progress,
        operator: currentStep.operator,
        stability: rec.stabilityAssessment
      });
    });

    return result;
  }, [conservationRecords, artifacts]);

  const queueData = useMemo(() => {
    return conservationRecords.map(rec => {
      const artifact = artifacts.find(a => a.id === rec.artifactId);
      const site = artifact ? sites.find(s => s.id === artifact.siteId) : null;
      const currentStep = rec.steps.find(s => !s.endTime);
      const totalSteps = 5;
      const stepIdx = currentStep ? STEP_ORDER.indexOf(currentStep.type) : totalSteps - 1;
      const progress = currentStep
        ? Math.round(((stepIdx + 0.6) / totalSteps) * 100)
        : 100;
      const startDate = currentStep?.startTime || rec.steps[0]?.startTime;
      const remainingDays = currentStep
        ? Math.max(1, 7 - Math.floor((Date.now() - new Date(currentStep.startTime).getTime()) / 86400000))
        : 0;
      return {
        conservationId: rec.id,
        artifactId: artifact?.id || '',
        code: artifact?.code || '',
        name: artifact?.name || artifact?.material || '',
        photoUrl: artifact?.photoUrl,
        siteName: site?.name || '',
        currentStep: currentStep?.type || null,
        currentStepName: currentStep ? conservationStepLabels[currentStep.type] : '已完成',
        startTime: startDate || '',
        remainingDays,
        progress,
        operator: currentStep?.operator || '—',
        stability: rec.stabilityAssessment
      };
    }).filter(r => r.artifactId);
  }, [conservationRecords, artifacts, sites]);

  const storageStats = useMemo(() => {
    const map: Record<StorageType, number> = {
      thermo_hygrostat: 0,
      freeze_dryer: 0,
      glycerin_bath: 0,
      sealed_bag: 0
    };
    conservationRecords.forEach(rec => {
      map[rec.storageCondition.type]++;
    });
    return Object.entries(map).map(([type, value]) => ({
      name: storageTypeLabels[type as StorageType],
      value,
      type
    }));
  }, [conservationRecords]);

  const inspectionCalendar = useMemo(() => {
    const today = new Date();
    const result: Array<{ date: string; dayOfMonth: number; items: Array<{ id: string; code: string; name?: string; stability: string }> }> = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      const items = conservationRecords
        .filter(rec => rec.nextInspection.slice(0, 10) === dateStr)
        .map(rec => {
          const art = artifacts.find(a => a.id === rec.artifactId);
          return {
            id: rec.id,
            code: art?.code || '',
            name: art?.name,
            stability: rec.stabilityAssessment
          };
        });
      if (items.length > 0 || i % 5 === 0) {
        result.push({
          date: dateStr,
          dayOfMonth: d.getDate(),
          items
        });
      }
    }
    return result;
  }, [conservationRecords, artifacts]);

  const stabilityDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    conservationRecords.forEach(rec => {
      const key = stabilityLabels[rec.stabilityAssessment];
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [conservationRecords]);

  const selectedDetail = useMemo(() => {
    if (!selectedArtifact) return null;
    const artifact = artifacts.find(a => a.id === selectedArtifact);
    const rec = getConservationByArtifactId(selectedArtifact);
    const site = artifact ? sites.find(s => s.id === artifact.siteId) : null;
    return { artifact, record: rec, site };
  }, [selectedArtifact, artifacts, getConservationByArtifactId, sites]);

  return (
    <div className={cn('space-y-6 transition-all duration-500', mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')}>
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">保护实验室工作台</h1>
          <p className="text-sm text-text-muted mt-1">
            全流程文物保护管理 · {inLabArtifacts.length} 件实验室处理中 · {conservationRecords.length} 条保护档案
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        <StatCard icon={FlaskConical} value={stats.inProcessing} label="处理中文物" trend="+2" trendUp color="text-primary-light" borderColor="#00b8d4" />
        <StatCard icon={CheckCircle} value={stats.completed} label="已完成保护" trend="+5" trendUp color="text-success" borderColor="#4ecdc4" />
        <StatCard icon={Calendar} value={stats.toInspect} label="7天内待巡查" trend="-1" trendUp={false} color="text-warning" borderColor="#ffd93d" />
        <StatCard icon={Droplets} value={stats.inDesalination} label="脱盐处理中" color="text-info" borderColor="#64b5f6" />
        <StatCard icon={Puzzle} value={stats.inRepair} label="修复/加固中" color="text-purple-300" borderColor="#a78bfa" />
        <StatCard icon={Shield} value={stats.stable} label="状态稳定件数" trend="+3" trendUp color="text-emerald-300" borderColor="#34d399" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabs={[
            { key: 'workbench', label: '工作台视图', icon: <LayoutGrid className="w-4 h-4" /> },
            { key: 'queue', label: '文物处理队列', icon: <Table className="w-4 h-4" /> },
            { key: 'inventory', label: '库存管理', icon: <Boxes className="w-4 h-4" /> }
          ]}
        />
      </div>

      {activeTab === 'workbench' && (
        <div className="glass-card p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {STEP_ORDER.map(stepType => {
              const Icon = STEP_ICONS[stepType];
              const color = STEP_COLORS[stepType];
              const items = kanbanData[stepType] || [];
              return (
                <div key={stepType} className="flex flex-col min-h-[400px]">
                  <div
                    className="flex items-center gap-2 p-3 rounded-lg mb-3 border"
                    style={{
                      background: `linear-gradient(135deg, ${color}15, ${color}05)`,
                      borderColor: `${color}30`
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color }} strokeWidth={1.8} />
                    <span className="font-serif font-semibold text-sm" style={{ color }}>
                      {conservationStepLabels[stepType]}
                    </span>
                    <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: `${color}25`, color }}>
                      {items.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                    {items.length === 0 ? (
                      <div className="text-center text-xs text-text-muted py-8 border border-dashed border-border/40 rounded-lg">
                        暂无处理中的文物
                      </div>
                    ) : (
                      items.map(item => (
                        <div
                          key={item.artifactId}
                          onClick={() => setSelectedArtifact(item.artifactId)}
                          className="glass-card p-3 cursor-pointer hover:border-primary/40 transition-all group"
                        >
                          <div className="flex items-start gap-3 mb-2">
                            <div className="w-10 h-10 rounded-lg bg-bg-secondary/80 border border-border/60 shrink-0 overflow-hidden">
                              {item.photoUrl ? (
                                <img src={item.photoUrl} alt={item.code} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <FlaskConical className="w-4 h-4 text-text-muted" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-mono text-primary truncate">{item.code}</div>
                              <div className="text-sm text-text-primary truncate mt-0.5">
                                {item.name || '未命名文物'}
                              </div>
                            </div>
                          </div>
                          <div className="text-[11px] text-text-muted flex items-center gap-1 mb-2">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(item.startTime)}
                          </div>
                          <div className="mb-2">
                            <div className="flex justify-between text-[10px] text-text-muted mb-1">
                              <span>进度</span>
                              <span>{item.progress}%</span>
                            </div>
                            <div className="h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${item.progress}%`, background: `linear-gradient(90deg, ${color}cc, ${color})` }}
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                              <User className="w-3 h-3 text-primary" />
                            </div>
                            <span className="text-xs text-text-secondary truncate">{item.operator}</span>
                            <span className={cn(
                              'ml-auto text-[10px]',
                              stabilityColors[item.stability as keyof typeof stabilityColors]
                            )}>
                              {stabilityLabels[item.stability as keyof typeof stabilityLabels]}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'queue' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">文物</th>
                  <th className="table-header">所在步骤</th>
                  <th className="table-header">开始时间</th>
                  <th className="table-header">预计完成</th>
                  <th className="table-header">剩余进度</th>
                  <th className="table-header">操作员</th>
                  <th className="table-header">操作</th>
                </tr>
              </thead>
              <tbody>
                {queueData.map(item => (
                  <tr key={item.conservationId} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-bg-secondary/80 border border-border/60 shrink-0 overflow-hidden">
                          {item.photoUrl ? (
                            <img src={item.photoUrl} alt={item.code} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FlaskConical className="w-3.5 h-3.5 text-text-muted" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-mono text-primary">{item.code}</div>
                          <div className="text-sm text-text-primary truncate max-w-[180px]">
                            {item.name}
                          </div>
                          <div className="text-[10px] text-text-muted truncate max-w-[180px]">{item.siteName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      {item.currentStep ? (
                        <span className="badge" style={{
                          background: `${STEP_COLORS[item.currentStep]}20`,
                          color: STEP_COLORS[item.currentStep],
                          borderColor: `${STEP_COLORS[item.currentStep]}30`
                        }}>
                          {STEP_ICONS[item.currentStep] && (
                            <span className={cn(STEP_ICONS[item.currentStep])} />
                          )}
                          {item.currentStepName}
                        </span>
                      ) : (
                        <span className="badge bg-success/20 text-success border-success/30">
                          <CheckCircle className="w-3 h-3" /> 已完成
                        </span>
                      )}
                    </td>
                    <td className="table-cell text-xs">{formatDateTime(item.startTime)}</td>
                    <td className="table-cell text-xs">
                      {item.currentStep ? `约 ${item.remainingDays} 天后` : '—'}
                    </td>
                    <td className="table-cell">
                      <div className="w-28">
                        <div className="flex justify-between text-[10px] text-text-muted mb-1">
                          <span>{100 - item.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                          <User className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-xs">{item.operator}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSelectedArtifact(item.artifactId)}
                          className="btn-ghost text-xs px-2 py-1"
                        >
                          <Eye className="w-3 h-3" /> 详情
                        </button>
                        <button className="btn-ghost text-xs px-2 py-1">
                          <Download className="w-3 h-3" /> 报告
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="glass-card p-5">
            <div className="section-title mb-4">
              <Package className="w-4 h-4 text-primary" strokeWidth={1.8} />
              存放位置统计
            </div>
            <div className="space-y-3">
              {storageStats.map(s => {
                const max = Math.max(...storageStats.map(x => x.value), 1);
                const percent = (s.value / max) * 100;
                const colors: Record<string, string> = {
                  thermo_hygrostat: '#00b8d4',
                  freeze_dryer: '#64b5f6',
                  glycerin_bath: '#a78bfa',
                  sealed_bag: '#4ecdc4'
                };
                const c = colors[s.type] || PIE_COLORS[0];
                const icons: Record<string, any> = {
                  thermo_hygrostat: Thermometer,
                  freeze_dryer: Snowflake,
                  glycerin_bath: Beaker,
                  sealed_bag: Archive
                };
                const Icon = icons[s.type] || Package;
                return (
                  <div key={s.type}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" style={{ color: c }} />
                        <span className="text-sm text-text-primary">{s.name}</span>
                      </div>
                      <span className="text-sm font-medium" style={{ color: c }}>{s.value}</span>
                    </div>
                    <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${c}88, ${c})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 pt-5 border-t border-border/40">
              <div className="section-title text-sm mb-3">
                <Shield className="w-4 h-4 text-primary" strokeWidth={1.8} />
                状态分布
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={stabilityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}`}
                    labelLine={false}
                    fontSize={10}
                    fill="#90caf9"
                  >
                    {stabilityDistribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="rgba(19,47,76,0.9)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip {...deepSeaTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-5 xl:col-span-2">
            <div className="section-title mb-4">
              <Calendar className="w-4 h-4 text-primary" strokeWidth={1.8} />
              未来30天巡查日历
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 max-h-[480px] overflow-y-auto pr-1">
              {inspectionCalendar.map(day => (
                <div
                  key={day.date}
                  className={cn(
                    'p-3 rounded-lg border transition-all',
                    day.items.length > 0
                      ? 'bg-primary/8 border-primary/30'
                      : 'bg-bg-secondary/30 border-border/30'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif font-semibold text-base text-text-primary">
                      {day.dayOfMonth}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      {formatDate(day.date, 'MM-dd')}
                    </span>
                  </div>
                  {day.items.length === 0 ? (
                    <div className="text-[10px] text-text-muted/60 text-center py-2">无巡查</div>
                  ) : (
                    <div className="space-y-1.5">
                      {day.items.map(it => (
                        <div
                          key={it.id}
                          onClick={() => setSelectedArtifact(it.id.split('-')[0] === 'cons' ? null : it.id)}
                          className="text-xs p-1.5 rounded bg-bg-secondary/50 cursor-pointer hover:bg-primary/15 transition-colors"
                        >
                          <div className="font-mono text-[10px] text-primary truncate">{it.code}</div>
                          <div className={cn(
                            'text-[10px] mt-0.5',
                            stabilityColors[it.stability as keyof typeof stabilityColors]
                          )}>
                            {stabilityLabels[it.stability as keyof typeof stabilityLabels]}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={!!selectedDetail}
        onClose={() => setSelectedArtifact(null)}
        size="lg"
        title="文物保护档案详情"
      >
        {selectedDetail && selectedDetail.artifact && selectedDetail.record && (
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 rounded-xl bg-bg-secondary/80 border border-border/60 shrink-0 overflow-hidden">
                {selectedDetail.artifact.photoUrl ? (
                  <img src={selectedDetail.artifact.photoUrl} alt={selectedDetail.artifact.code} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FlaskConical className="w-8 h-8 text-text-muted" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif text-lg font-semibold text-text-primary">
                    {selectedDetail.artifact.name || `${selectedDetail.artifact.initialEra}·${selectedDetail.artifact.material}`}
                  </h3>
                  <span className={cn('tag', artifactStatusColors[selectedDetail.artifact.status])}>
                    {artifactStatusLabels[selectedDetail.artifact.status]}
                  </span>
                  <span className={cn(
                    'tag text-[10px]',
                    stabilityColors[selectedDetail.record.stabilityAssessment]
                  )}>
                    {stabilityLabels[selectedDetail.record.stabilityAssessment]}
                  </span>
                </div>
                <div className="text-sm font-mono text-primary">{selectedDetail.artifact.code}</div>
                <div className="text-sm text-text-muted">
                  {selectedDetail.site?.name} · 探方 {selectedDetail.artifact.gridCode} · 埋深 {selectedDetail.artifact.depth}cm
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DataField label="存储方式" value={storageTypeLabels[selectedDetail.record.storageCondition.type]} />
              <DataField
                label="温湿度条件"
                value={`${selectedDetail.record.storageCondition.temperature}℃ / ${selectedDetail.record.storageCondition.humidity}%`}
              />
              <DataField
                label="存放位置"
                value={selectedDetail.record.storageCondition.cabinetCode || '通用库房'}
              />
              <DataField
                label="巡查周期"
                value={`每 ${selectedDetail.record.inspectionCycle} 天`}
              />
              <DataField
                label="上次巡查"
                value={selectedDetail.record.lastInspection ? formatDate(selectedDetail.record.lastInspection) : '—'}
              />
              <DataField
                label="下次巡查"
                value={formatDate(selectedDetail.record.nextInspection)}
              />
            </div>

            <div>
              <div className="section-title text-sm mb-3">保护处理步骤</div>
              <div className="space-y-2">
                {selectedDetail.record.steps.map((step, idx) => {
                  const Icon = STEP_ICONS[step.type];
                  const color = STEP_COLORS[step.type];
                  const isDone = !!step.endTime;
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        'p-3 rounded-lg border flex items-start gap-3',
                        isDone ? 'bg-success/5 border-success/20' : 'bg-primary/5 border-primary/20'
                      )}
                    >
                      <div
                        className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center"
                        style={{ background: `${color}20` }}
                      >
                        <Icon className="w-4 h-4" style={{ color }} strokeWidth={1.8} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm text-text-primary">
                            {conservationStepLabels[step.type]}
                          </span>
                          {isDone ? (
                            <span className="tag bg-success/20 text-success text-[10px]">
                              <CheckCircle className="w-2.5 h-2.5" /> 已完成
                            </span>
                          ) : (
                            <span className="tag bg-primary/20 text-primary text-[10px]">
                              <Clock className="w-2.5 h-2.5" /> 进行中
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-text-muted mt-1 flex-wrap">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {step.operator}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(step.startTime)}
                          </span>
                          {step.endTime && (
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              {formatDateTime(step.endTime)}
                            </span>
                          )}
                          {step.endTime && step.startTime && (
                            <span>
                              耗时 {calcDuration(step.startTime, step.endTime)}
                            </span>
                          )}
                        </div>
                        {step.notes && (
                          <p className="text-xs text-text-secondary mt-2 leading-relaxed">{step.notes}</p>
                        )}
                        {step.chemicals.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {step.chemicals.map((ch, i) => (
                              <span key={i} className="tag bg-bg-secondary/80 text-text-secondary text-[10px]">
                                <Beaker className="w-2.5 h-2.5 mr-1" />
                                {ch.name} {ch.concentration}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LabCenter;
