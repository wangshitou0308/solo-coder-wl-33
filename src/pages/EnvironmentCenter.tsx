import { useState, useMemo, useEffect } from 'react';
import {
  Activity, AlertTriangle, Waves, Thermometer, Droplets,
  ArrowUpRight, ArrowDownRight, Minus, CheckCircle, Clock,
  Filter, Eye, Download, Anchor, MapPin, Zap, Gauge,
  AlertCircle, ShieldAlert, Wind, Fish, ChartBar, BarChart3,
  AreaChart as AreaChartIcon, SlidersHorizontal, X, ChevronRight
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  alertTypeLabels, alertLevelLabels, alertLevelColors,
  threatTypeLabels, siteTypeLabels, siteTypeColors
} from '../utils/constants';
import {
  cn, formatDate, formatDateTime, formatNumber, daysUntil
} from '../utils/format';
import { Tabs, DataField, Modal } from '../components/ui/Popover';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  LineChart, Line, ComposedChart, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, Cell
} from 'recharts';
import type { AlertType, AlertLevel, AlertStatus, Site } from '../types';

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

const CHART_COLORS = {
  temp: '#ff6b6b',
  salinity: '#4ecdc4',
  turbidity: '#ffd93d',
  do: '#64b5f6',
  barnacle: '#a78bfa',
  algae: '#34d399',
  sedimentation: '#f59e0b'
};

interface EnvParam {
  key: keyof Pick<any, 'waterTemp' | 'salinity' | 'dissolvedOxygen' | 'pH' | 'turbidity' | 'sedimentation'>;
  label: string;
  unit: string;
  icon: any;
  color: string;
  warn: number | [number, number];
  danger: number | [number, number];
}

const PARAMS: EnvParam[] = [
  { key: 'waterTemp', label: '水温', unit: '℃', icon: Thermometer, color: '#ff6b6b', warn: 27, danger: 30 },
  { key: 'salinity', label: '盐度', unit: '‰', icon: Droplets, color: '#4ecdc4', warn: 35, danger: 37 },
  { key: 'dissolvedOxygen', label: '溶解氧', unit: 'mg/L', icon: Wind, color: '#64b5f6', warn: 5.0, danger: 4.5 },
  { key: 'pH', label: 'pH值', unit: '', icon: FlaskConical, color: '#a78bfa', warn: [7.6, 8.4], danger: [7.4, 8.6] },
  { key: 'turbidity', label: '浊度', unit: 'NTU', icon: Gauge, color: '#ffd93d', warn: 20, danger: 30 },
  { key: 'sedimentation', label: '冲淤变化', unit: 'cm', icon: BarChart3, color: '#f59e0b', warn: 8, danger: 15 }
];

const checkAbnormal = (value: number, warn: number | [number, number], danger: number | [number, number]): 'normal' | 'warn' | 'danger' => {
  if (Array.isArray(warn) && Array.isArray(danger)) {
    if (value < danger[0] || value > danger[1]) return 'danger';
    if (value < warn[0] || value > warn[1]) return 'warn';
    return 'normal';
  }
  const w = warn as number;
  const d = danger as number;
  if (value >= d) return 'danger';
  if (value >= w) return 'warn';
  return 'normal';
};

import { FlaskConical } from 'lucide-react';

const EnvironmentCenter = () => {
  const sites = useAppStore(s => s.sites);
  const environmentRecords = useAppStore(s => s.environmentRecords);
  const alerts = useAppStore(s => s.alerts);
  const threatRecords = useAppStore(s => s.threatRecords);
  const acknowledgeAlert = useAppStore(s => s.acknowledgeAlert);
  const resolveAlert = useAppStore(s => s.resolveAlert);
  const getEnvBySiteId = useAppStore(s => s.getEnvBySiteId);
  const getAlertsBySiteId = useAppStore(s => s.getAlertsBySiteId);
  const getThreatsBySiteId = useAppStore(s => s.getThreatsBySiteId);

  const [mounted, setMounted] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>(sites[0]?.id || '');
  const [filterLevel, setFilterLevel] = useState<AlertLevel | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AlertStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<AlertType | 'all'>('all');
  const [resolveModal, setResolveModal] = useState<string | null>(null);
  const [resolveText, setResolveText] = useState('');
  const [selectedThreat, setSelectedThreat] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const alertSummary = useMemo(() => ({
    pending: alerts.filter(a => a.status === 'pending').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length
  }), [alerts]);

  const siteAlertCounts = useMemo(() => {
    return sites.map(s => ({
      siteId: s.id,
      name: s.name,
      count: alerts.filter(a => a.siteId === s.id && a.status !== 'resolved').length
    })).sort((a, b) => b.count - a.count);
  }, [sites, alerts]);

  const currentSite = useMemo(() =>
    sites.find(s => s.id === selectedSiteId),
    [sites, selectedSiteId]
  );

  const siteEnvRecords = useMemo(() =>
    getEnvBySiteId(selectedSiteId),
    [getEnvBySiteId, selectedSiteId]
  );

  const latestRecord = useMemo(() =>
    siteEnvRecords[siteEnvRecords.length - 1],
    [siteEnvRecords]
  );

  const prevRecord = useMemo(() =>
    siteEnvRecords[siteEnvRecords.length - 2],
    [siteEnvRecords]
  );

  const trendData30d = useMemo(() => {
    const dailyMap: Record<string, any> = {};
    siteEnvRecords.forEach(r => {
      const day = r.recordTime.slice(0, 10);
      if (!dailyMap[day]) {
        dailyMap[day] = {
          date: day,
          waterTemp: 0,
          salinity: 0,
          turbidity: 0,
          dissolvedOxygen: 0,
          count: 0,
          barnacleCoverage: 0,
          algaeCoverage: 0,
          sedimentation: 0
        };
      }
      dailyMap[day].waterTemp += r.waterTemp;
      dailyMap[day].salinity += r.salinity;
      dailyMap[day].turbidity += r.turbidity;
      dailyMap[day].dissolvedOxygen += r.dissolvedOxygen;
      dailyMap[day].barnacleCoverage += r.biofouling.barnacleCoverage;
      dailyMap[day].algaeCoverage += r.biofouling.algaeCoverage;
      dailyMap[day].sedimentation += r.sedimentation;
      dailyMap[day].count++;
    });
    return Object.values(dailyMap).map(d => ({
      ...d,
      date: d.date.slice(5),
      waterTemp: +(d.waterTemp / d.count).toFixed(1),
      salinity: +(d.salinity / d.count).toFixed(1),
      turbidity: +(d.turbidity / d.count).toFixed(1),
      dissolvedOxygen: +(d.dissolvedOxygen / d.count).toFixed(1),
      barnacleCoverage: +(d.barnacleCoverage / d.count).toFixed(0),
      algaeCoverage: +(d.algaeCoverage / d.count).toFixed(0),
      sedimentation: +d.sedimentation.toFixed(1)
    })).slice(-30);
  }, [siteEnvRecords]);

  const miniTrendData = useMemo(() =>
    siteEnvRecords.slice(-12).map(r => ({
      time: formatDate(r.recordTime, 'MM-dd'),
      ...r
    })),
    [siteEnvRecords]
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter(a => {
      if (filterLevel !== 'all' && a.level !== filterLevel) return false;
      if (filterStatus !== 'all' && a.status !== filterStatus) return false;
      if (filterType !== 'all' && a.type !== filterType) return false;
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [alerts, filterLevel, filterStatus, filterType]);

  const currentSiteThreats = useMemo(() =>
    getThreatsBySiteId(selectedSiteId),
    [getThreatsBySiteId, selectedSiteId]
  );

  const handleAcknowledge = (alertId: string) => {
    acknowledgeAlert(alertId, '当前操作员');
  };

  const handleResolve = (alertId: string) => {
    resolveAlert(alertId, '当前操作员', resolveText || '已处理');
    setResolveModal(null);
    setResolveText('');
  };

  const selectedThreatDetail = useMemo(() => {
    if (!selectedThreat) return null;
    const t = threatRecords.find(x => x.id === selectedThreat);
    const site = t ? sites.find(s => s.id === t.siteId) : null;
    return { threat: t, site };
  }, [selectedThreat, threatRecords, sites]);

  const renderMiniTrend = (dataKey: string, color: string) => (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={miniTrendData} margin={{ top: 2, right: 2, left: 0, bottom: 2 }}>
        <defs>
          <linearGradient id={`mini-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          fill={`url(#mini-${dataKey})`}
          strokeWidth={1.5}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );

  const renderParamCard = (param: EnvParam) => {
    const value = latestRecord ? (latestRecord as any)[param.key] : 0;
    const prev = prevRecord ? (prevRecord as any)[param.key] : value;
    const diff = +(value - prev).toFixed(2);
    const status = checkAbnormal(value, param.warn, param.danger);
    const Icon = param.icon;
    const isAbnormal = status !== 'normal';
    const borderColor = status === 'danger' ? '#ff6b6b' : status === 'warn' ? '#ffd93d' : 'rgba(0,184,212,0.15)';
    const bgColor = status === 'danger' ? 'rgba(255,107,107,0.08)' : status === 'warn' ? 'rgba(255,217,61,0.08)' : 'transparent';

    return (
      <div
        className={cn('glass-card p-4 transition-all', isAbnormal && 'animate-pulse-slow')}
        style={{
          borderColor,
          background: bgColor || undefined
        }}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${param.color}20` }}
            >
              <Icon className="w-4 h-4" style={{ color: param.color }} strokeWidth={1.8} />
            </div>
            <div>
              <div className="text-xs text-text-muted">{param.label}</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-serif" style={{ color: param.color }}>
                  {formatNumber(value, param.key === 'pH' ? 2 : 1)}
                </span>
                <span className="text-xs text-text-muted">{param.unit}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {isAbnormal ? (
              <span className={cn(
                'badge text-[10px] px-2 py-0.5',
                status === 'danger' ? 'bg-danger/20 text-danger border-danger/30' : 'bg-warning/20 text-warning border-warning/30'
              )}>
                <AlertCircle className="w-2.5 h-2.5 mr-0.5" />
                {status === 'danger' ? '异常' : '警告'}
              </span>
            ) : (
              <span className="badge bg-success/20 text-success border-success/30 text-[10px] px-2 py-0.5">
                <CheckCircle className="w-2.5 h-2.5 mr-0.5" />
                正常
              </span>
            )}
            <div className={cn(
              'flex items-center gap-0.5 text-[10px]',
              diff > 0 ? 'text-danger' : diff < 0 ? 'text-success' : 'text-text-muted'
            )}>
              {diff > 0 ? <ArrowUpRight className="w-3 h-3" /> : diff < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
              {diff > 0 ? '+' : ''}{diff}
            </div>
          </div>
        </div>
        <div className="text-[10px] text-text-muted mb-2">
          阈值：
          {Array.isArray(param.warn)
            ? `${param.danger[0]}~${param.danger[1]} ${param.unit}`
            : `≤${param.warn} / ≤${param.danger} ${param.unit}`}
        </div>
        {renderMiniTrend(param.key, param.color)}
      </div>
    );
  };

  return (
    <div className={cn('space-y-6 transition-all duration-500', mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')}>
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">环境监测中心</h1>
          <p className="text-sm text-text-muted mt-1">
            实时监测 {sites.length} 处遗址水环境 · {environmentRecords.length} 条监测记录 · {alertSummary.pending} 条告警待处理
          </p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-danger" />
              <div>
                <div className="text-xs text-text-muted">活跃告警</div>
                <div className="flex items-baseline gap-3">
                  <span className="text-lg font-bold font-serif text-danger">{alertSummary.pending}</span>
                  <span className="text-xs text-text-muted">待处理</span>
                  <span className="text-lg font-bold font-serif text-warning">{alertSummary.acknowledged}</span>
                  <span className="text-xs text-text-muted">已确认</span>
                  <span className="text-lg font-bold font-serif text-success">{alertSummary.resolved}</span>
                  <span className="text-xs text-text-muted">已解决</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap min-w-[300px]">
            <span className="text-xs text-text-muted shrink-0">遗址告警分布：</span>
            <div className="flex items-center gap-1 flex-wrap">
              {siteAlertCounts.slice(0, 5).map(s => {
                const maxCount = Math.max(...siteAlertCounts.map(x => x.count), 1);
                const width = Math.max(40, (s.count / maxCount) * 120);
                return (
                  <div
                    key={s.siteId}
                    className="flex items-center gap-1.5 text-[10px]"
                  >
                    <span className="text-text-muted w-16 truncate" title={s.name}>
                      {s.name.slice(0, 4)}...
                    </span>
                    <div className="h-3 rounded-full bg-bg-secondary overflow-hidden" style={{ width }}>
                      <div
                        className={cn(
                          'h-full rounded-full',
                          s.count > 2 ? 'bg-danger' : s.count > 0 ? 'bg-warning' : 'bg-success/50'
                        )}
                        style={{ width: `${(s.count / Math.max(s.count, 1)) * 100}%` }}
                      />
                    </div>
                    <span className={cn(
                      'font-medium w-4 text-right',
                      s.count > 2 ? 'text-danger' : s.count > 0 ? 'text-warning' : 'text-text-muted'
                    )}>
                      {s.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div>
        <Tabs
          activeKey={selectedSiteId}
          onChange={setSelectedSiteId}
          tabs={sites.map(s => ({
            key: s.id,
            label: s.name,
            icon: <MapPin className="w-3.5 h-3.5" />
          }))}
        />
      </div>

      {currentSite && latestRecord && (
        <div className="glass-card p-5">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-5">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-border shrink-0">
                {currentSite.photoUrl ? (
                  <img src={currentSite.photoUrl} alt={currentSite.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-bg-secondary/80">
                    <Anchor className="w-6 h-6 text-text-muted" />
                  </div>
                )}
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-text-primary">{currentSite.name}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className={cn('badge text-[10px]', siteTypeColors[currentSite.type])}>
                    {siteTypeLabels[currentSite.type]}
                  </span>
                  <span className="text-xs text-text-muted">
                    水深 {currentSite.depthRange.min}~{currentSite.depthRange.max}m
                  </span>
                  <span className="text-xs text-text-muted">·</span>
                  <span className="text-xs text-text-muted">{currentSite.era}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-text-muted">最新监测时间</div>
              <div className="font-mono text-sm text-primary mt-0.5">{formatDateTime(latestRecord.recordTime)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PARAMS.map(p => renderParamCard(p))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="chart-container">
          <div className="section-title mb-3">
            <AreaChartIcon className="w-4 h-4 text-primary" strokeWidth={1.8} />
            水温与盐度变化趋势（近30天）
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={trendData30d} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.temp} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={CHART_COLORS.temp} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" />
              <XAxis dataKey="date" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis yAxisId="left" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...deepSeaTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#90caf9' }} />
              <Area yAxisId="left" type="monotone" dataKey="waterTemp" name="水温(℃)" stroke={CHART_COLORS.temp} fill="url(#tempGrad)" strokeWidth={2.5} />
              <Line yAxisId="right" type="monotone" dataKey="salinity" name="盐度(‰)" stroke={CHART_COLORS.salinity} strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="section-title mb-3">
            <Waves className="w-4 h-4 text-primary" strokeWidth={1.8} />
            浊度与溶解氧组合图（近30天）
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={trendData30d} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="turbGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.turbidity} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={CHART_COLORS.turbidity} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" />
              <XAxis dataKey="date" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis yAxisId="left" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...deepSeaTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#90caf9' }} />
              <Area yAxisId="left" type="monotone" dataKey="turbidity" name="浊度(NTU)" stroke={CHART_COLORS.turbidity} fill="url(#turbGrad)" strokeWidth={2.5} />
              <Line yAxisId="right" type="monotone" dataKey="dissolvedOxygen" name="溶解氧(mg/L)" stroke={CHART_COLORS.do} strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="section-title mb-3">
            <Fish className="w-4 h-4 text-primary" strokeWidth={1.8} />
            生物附着堆积面积图（近30天）
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trendData30d} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="barnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.barnacle} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={CHART_COLORS.barnacle} stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="algaeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.algae} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={CHART_COLORS.algae} stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" />
              <XAxis dataKey="date" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...deepSeaTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#90caf9' }} />
              <Area type="monotone" dataKey="barnacleCoverage" name="藤壶覆盖率(%)" stackId="1" stroke={CHART_COLORS.barnacle} fill="url(#barnGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="algaeCoverage" name="海藻覆盖率(%)" stackId="1" stroke={CHART_COLORS.algae} fill="url(#algaeGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="section-title mb-3">
            <ChartBar className="w-4 h-4 text-primary" strokeWidth={1.8} />
            冲淤变化柱状图（近30天）
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trendData30d} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" vertical={false} />
              <XAxis dataKey="date" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...deepSeaTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="sedimentation" name="冲淤量(cm)" radius={[3, 3, 0, 0]}>
                {trendData30d.map((d, i) => (
                  <Cell
                    key={i}
                    fill={d.sedimentation < 0 ? CHART_COLORS.sedimentation : '#4ecdc4'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div className="section-title">
            <ShieldAlert className="w-4 h-4 text-primary" strokeWidth={1.8} />
            告警管理
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-text-muted" />
            <select
              value={filterLevel}
              onChange={e => setFilterLevel(e.target.value as any)}
              className="input-base text-xs w-28 py-1.5"
            >
              <option value="all">全部级别</option>
              <option value="warn">警告</option>
              <option value="danger">危险</option>
            </select>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as any)}
              className="input-base text-xs w-28 py-1.5"
            >
              <option value="all">全部状态</option>
              <option value="pending">待处理</option>
              <option value="acknowledged">已确认</option>
              <option value="resolved">已解决</option>
            </select>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value as any)}
              className="input-base text-xs w-36 py-1.5"
            >
              <option value="all">全部类型</option>
              {Object.entries(alertTypeLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">级别</th>
                <th className="table-header">类型</th>
                <th className="table-header">遗址</th>
                <th className="table-header">告警信息</th>
                <th className="table-header">实测值/阈值</th>
                <th className="table-header">状态</th>
                <th className="table-header">创建时间</th>
                <th className="table-header">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="table-cell text-center text-text-muted py-8">
                    暂无匹配的告警记录
                  </td>
                </tr>
              ) : (
                filteredAlerts.map(a => {
                  const site = sites.find(s => s.id === a.siteId);
                  return (
                    <tr key={a.id} className="table-row">
                      <td className="table-cell">
                        <span className={cn('badge', alertLevelColors[a.level])}>
                          {a.level === 'danger' ? <AlertCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                          {alertLevelLabels[a.level]}
                        </span>
                      </td>
                      <td className="table-cell text-xs">
                        <span className="tag bg-bg-secondary/80 text-text-secondary">
                          {alertTypeLabels[a.type]}
                        </span>
                      </td>
                      <td className="table-cell text-xs truncate max-w-[140px]" title={site?.name}>
                        {site?.name || '—'}
                      </td>
                      <td className="table-cell text-xs max-w-[280px]">{a.message}</td>
                      <td className="table-cell">
                        <div className="text-xs">
                          <span className={cn(
                            'font-mono font-medium',
                            a.level === 'danger' ? 'text-danger' : 'text-warning'
                          )}>
                            {formatNumber(a.value, 1)}
                          </span>
                          <span className="text-text-muted mx-1">/</span>
                          <span className="font-mono text-text-muted">{formatNumber(a.threshold, 1)}</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={cn(
                          'badge text-[10px]',
                          a.status === 'pending'
                            ? 'bg-danger/20 text-danger border-danger/30'
                            : a.status === 'acknowledged'
                              ? 'bg-warning/20 text-warning border-warning/30'
                              : 'bg-success/20 text-success border-success/30'
                        )}>
                          {a.status === 'pending' ? '待处理' : a.status === 'acknowledged' ? '已确认' : '已解决'}
                        </span>
                      </td>
                      <td className="table-cell text-xs text-text-muted">{formatDateTime(a.createdAt)}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          {a.status === 'pending' && (
                            <button
                              onClick={() => handleAcknowledge(a.id)}
                              className="btn-ghost text-xs px-2 py-1 text-warning hover:text-warning"
                            >
                              <CheckCircle className="w-3 h-3" /> 确认
                            </button>
                          )}
                          {a.status !== 'resolved' && (
                            <button
                              onClick={() => { setResolveModal(a.id); setResolveText(''); }}
                              className="btn-ghost text-xs px-2 py-1 text-success hover:text-success"
                            >
                              <Zap className="w-3 h-3" /> 解决
                            </button>
                          )}
                          <button className="btn-ghost text-xs px-2 py-1">
                            <Eye className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="section-title mb-4">
          <AlertTriangle className="w-4 h-4 text-primary" strokeWidth={1.8} />
          威胁记录档案
          <span className="ml-2 text-xs text-text-muted font-normal">
            （{currentSite?.name || '当前遗址'}）
          </span>
        </div>
        {currentSiteThreats.length === 0 ? (
          <div className="text-center text-sm text-text-muted py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-success/15 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            当前遗址暂无威胁记录
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSiteThreats.map(t => (
              <div
                key={t.id}
                onClick={() => setSelectedThreat(t.id)}
                className="glass-card p-4 cursor-pointer hover:border-primary/40 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'badge text-[10px]',
                      t.type === 'trawl_scratch' || t.type === 'anchor_damage'
                        ? 'bg-danger/20 text-danger border-danger/30'
                        : t.type === 'pollution'
                          ? 'bg-warning/20 text-warning border-warning/30'
                          : 'bg-primary/20 text-primary border-primary/30'
                    )}>
                      {threatTypeLabels[t.type]}
                    </span>
                    <span className="text-xs text-text-muted">{formatDate(t.date)}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                </div>
                <p className="text-sm text-text-primary line-clamp-2 leading-relaxed mb-3">
                  {t.description}
                </p>
                <div className="pt-3 border-t border-border/40 space-y-1.5">
                  <div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">影响评估</div>
                    <p className="text-xs text-text-secondary line-clamp-1">{t.impactAssessment}</p>
                  </div>
                  <div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">防护措施</div>
                    <p className="text-xs text-text-secondary line-clamp-1">{t.measures}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={!!resolveModal}
        onClose={() => { setResolveModal(null); setResolveText(''); }}
        size="sm"
        title="处理告警"
      >
        <div className="space-y-4">
          <div>
            <label className="data-label block mb-2">处理说明</label>
            <textarea
              value={resolveText}
              onChange={e => setResolveText(e.target.value)}
              className="input-base min-h-[100px] resize-none"
              placeholder="请描述告警处理情况..."
            />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            onClick={() => { setResolveModal(null); setResolveText(''); }}
            className="btn-secondary text-sm"
          >
            取消
          </button>
          <button
            onClick={() => resolveModal && handleResolve(resolveModal)}
            className="btn-primary text-sm"
          >
            <CheckCircle className="w-4 h-4" />
            确认解决
          </button>
        </div>
      </Modal>

      <Modal
        open={!!selectedThreatDetail}
        onClose={() => setSelectedThreat(null)}
        size="lg"
        title="威胁记录详情"
      >
        {selectedThreatDetail?.threat && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn(
                'badge',
                selectedThreatDetail.threat.type === 'trawl_scratch' || selectedThreatDetail.threat.type === 'anchor_damage'
                  ? 'bg-danger/20 text-danger border-danger/30'
                  : selectedThreatDetail.threat.type === 'pollution'
                    ? 'bg-warning/20 text-warning border-warning/30'
                    : 'bg-primary/20 text-primary border-primary/30'
              )}>
                {threatTypeLabels[selectedThreatDetail.threat.type]}
              </span>
              <span className="text-sm text-text-muted">
                {selectedThreatDetail.site?.name}
              </span>
              <span className="text-sm text-text-muted">·</span>
              <span className="text-sm text-text-muted">
                {formatDate(selectedThreatDetail.threat.date)}
              </span>
            </div>

            <div>
              <div className="section-title text-sm mb-2">事件描述</div>
              <p className="text-sm text-text-primary leading-relaxed">
                {selectedThreatDetail.threat.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-danger/8 border border-danger/20">
                <div className="section-title text-sm mb-2 text-danger">
                  <AlertTriangle className="w-4 h-4" />
                  影响评估
                </div>
                <p className="text-sm text-text-primary leading-relaxed">
                  {selectedThreatDetail.threat.impactAssessment}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-success/8 border border-success/20">
                <div className="section-title text-sm mb-2 text-success">
                  <ShieldAlert className="w-4 h-4" />
                  应对措施
                </div>
                <p className="text-sm text-text-primary leading-relaxed whitespace-pre-line">
                  {selectedThreatDetail.threat.measures}
                </p>
              </div>
            </div>

            {selectedThreatDetail.threat.photos.length > 0 && (
              <div>
                <div className="section-title text-sm mb-2">现场照片</div>
                <div className="grid grid-cols-3 gap-3">
                  {selectedThreatDetail.threat.photos.map((p, i) => (
                    <div key={i} className="aspect-video rounded-lg bg-bg-secondary/80 border border-border overflow-hidden flex items-center justify-center">
                      <Zap className="w-6 h-6 text-text-muted" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EnvironmentCenter;
