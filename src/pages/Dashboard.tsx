import { useEffect, useState, useMemo } from 'react';
import {
  Anchor,
  Gem,
  Waves,
  AlertTriangle,
  Grid3X3,
  FlaskConical,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Clock,
  TrendingUp,
  Activity,
  Map,
  Users,
  Eye,
  FileText,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Legend, ComposedChart,
} from 'recharts';
import { Link } from 'react-router-dom';
import { formatDate, formatDateTime } from '../utils/format';
import {
  siteStatusLabels, siteStatusColors, siteTypeLabels, artifactStatusLabels,
  artifactStatusColors, alertLevelColors, alertLevelLabels, alertTypeLabels,
} from '../utils/constants';
import { cn } from '../utils/format';

const StatCard = ({
  icon: Icon, value, label, trend, trendUp, color, borderColor, extra,
}: {
  icon: any;
  value: number | string;
  label: string;
  trend?: string;
  trendUp?: boolean;
  color: string;
  borderColor: string;
  extra?: React.ReactNode;
}) => (
  <div
    className="stat-card group"
    style={{ borderLeftColor: borderColor }}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</p>
        <p className={cn(
          'text-3xl font-bold mt-2 animate-count font-serif',
          color
        )}>
          {value}
        </p>
      </div>
      <div className={cn(
        'w-11 h-11 rounded-xl flex items-center justify-center',
        'bg-gradient-to-br shadow-md',
      )} style={{
        background: `linear-gradient(135deg, ${borderColor}33, ${borderColor}11)`,
      }}>
        <Icon className="w-5 h-5" style={{ color: borderColor }} strokeWidth={1.8} />
      </div>
    </div>
    <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between">
      {trend && (
        <div className="flex items-center gap-1 text-xs">
          {trendUp ? (
            <ArrowUpRight className="w-3.5 h-3.5 text-success" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5 text-danger" />
          )}
          <span className={cn(trendUp ? 'text-success' : 'text-danger')}>{trend}</span>
          <span className="text-text-muted">较上月</span>
        </div>
      )}
      {extra}
    </div>
  </div>
);

const Dashboard = () => {
  const sites = useAppStore(s => s.sites);
  const missions = useAppStore(s => s.missions);
  const artifacts = useAppStore(s => s.artifacts);
  const alerts = useAppStore(s => s.alerts);
  const grids = useAppStore(s => s.grids);
  const env = useAppStore(s => s.environmentRecords);
  const reports = useAppStore(s => s.reports);

  const stats = useMemo(() => ({
    totalSites: sites.length,
    totalArtifacts: artifacts.length,
    activeMissions: missions.filter(m => m.status === 'ongoing' || m.status === 'planned').length,
    pendingAlerts: alerts.filter(a => a.status === 'pending').length,
    inProgressGrids: grids.filter(g => g.status === 'in_progress').length,
    inLabArtifacts: artifacts.filter(a => a.status === 'in_lab').length,
  }), [sites, missions, artifacts, alerts, grids]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  // 月度发现文物趋势
  const monthlyArtifacts = useMemo(() => {
    const map: Record<string, number> = {};
    artifacts.forEach(a => {
      const key = a.extractedDate.slice(0, 7);
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([month, count]) => ({ month: month.slice(5) + '月', count }));
  }, [artifacts]);

  // 任务月度统计
  const monthlyMissions = useMemo(() => {
    const map: Record<string, { completed: number; planned: number }> = {};
    missions.forEach(m => {
      const key = m.createdAt.slice(0, 7);
      if (!map[key]) map[key] = { completed: 0, planned: 0 };
      if (m.status === 'completed') map[key].completed++;
      else map[key].planned++;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([month, v]) => ({ month: month.slice(5) + '月', 已完成: v.completed, 计划中: v.planned }));
  }, [missions]);

  // 水温趋势（取site-001最近20条）
  const tempTrend = useMemo(() => {
    return env
      .filter(e => e.siteId === 'site-001')
      .slice(-20)
      .map(e => ({
        time: formatDate(e.recordTime, 'MM-dd HH'),
        水温: +e.waterTemp.toFixed(1),
        盐度: +e.salinity.toFixed(1),
      }));
  }, [env]);

  // 遗址类型分布
  const typeDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    sites.forEach(s => { map[s.type] = (map[s.type] || 0) + 1; });
    return Object.entries(map).map(([k, v]) => ({
      name: siteTypeLabels[k as keyof typeof siteTypeLabels],
      value: v,
    }));
  }, [sites]);

  const PIE_COLORS = ['#00b8d4', '#4ecdc4', '#ffd93d', '#ff6b6b', '#a78bfa'];

  // 文物材质分布Top5
  const materialTop = useMemo(() => {
    const map: Record<string, number> = {};
    artifacts.forEach(a => { map[a.material] = (map[a.material] || 0) + 1; });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  }, [artifacts]);

  // 最新文物
  const recentArtifacts = useMemo(() => {
    return [...artifacts]
      .sort((a, b) => b.extractedDate.localeCompare(a.extractedDate))
      .slice(0, 5);
  }, [artifacts]);

  // 最新任务
  const recentMissions = useMemo(() => {
    return [...missions]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }, [missions]);

  // 活跃告警
  const activeAlerts = useMemo(() => {
    return alerts.filter(a => a.status !== 'resolved').slice(0, 5);
  }, [alerts]);

  return (
    <div className={cn(
      'space-y-6 transition-all duration-500',
      mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    )}>
      {/* 页面标题 */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">
            水下考古调查总控驾驶舱
          </h1>
          <p className="text-sm text-text-muted mt-1">
            实时监控全流程关键指标 · 共 {stats.totalSites} 处遗址 · {stats.totalArtifacts} 件出水文物
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/missions" className="btn-secondary text-sm">
            <Waves className="w-4 h-4" />
            任务概览
          </Link>
          <Link to="/environment" className="btn-primary text-sm">
            <Eye className="w-4 h-4" />
            查看环境监测
          </Link>
        </div>
      </div>

      {/* 核心指标卡 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        <StatCard
          icon={Anchor}
          value={stats.totalSites}
          label="管理遗址数"
          trend="+2"
          trendUp
          color="text-primary-light"
          borderColor="#00b8d4"
        />
        <StatCard
          icon={Grid3X3}
          value={stats.inProgressGrids}
          label="发掘中探方"
          trend="+8"
          trendUp
          color="text-info"
          borderColor="#64b5f6"
        />
        <StatCard
          icon={Waves}
          value={stats.activeMissions}
          label="活跃任务数"
          trend="+1"
          trendUp
          color="text-purple-300"
          borderColor="#a78bfa"
        />
        <StatCard
          icon={Gem}
          value={stats.totalArtifacts}
          label="出水文物数"
          trend="+32"
          trendUp
          color="text-warning"
          borderColor="#ffd93d"
        />
        <StatCard
          icon={FlaskConical}
          value={stats.inLabArtifacts}
          label="实验室处理中"
          color="text-success"
          borderColor="#4ecdc4"
        />
        <StatCard
          icon={AlertTriangle}
          value={stats.pendingAlerts}
          label="待处理告警"
          trend="-3"
          trendUp={false}
          color="text-danger"
          borderColor="#ff6b6b"
        />
      </div>

      {/* 图表区域1 - 趋势图 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* 水温趋势 */}
        <div className="chart-container xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="section-title">
              <Activity className="w-4 h-4 text-primary" strokeWidth={1.8} />
              南海一号遗址 - 水温与盐度变化
            </div>
            <span className="text-xs text-text-muted">最近20个监测周期</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={tempTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00b8d4" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00b8d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" />
              <XAxis dataKey="time" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis yAxisId="left" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(19,47,76,0.95)',
                  border: '1px solid rgba(0,184,212,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#e3f2fd',
                }}
                labelStyle={{ color: '#90caf9' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#90caf9' }} />
              <Area yAxisId="left" type="monotone" dataKey="水温" stroke="#00b8d4" fill="url(#tempGrad)" strokeWidth={2.5} unit="℃" />
              <Line yAxisId="right" type="monotone" dataKey="盐度" stroke="#ffd93d" strokeWidth={2} dot={false} unit="‰" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* 遗址类型分布 */}
        <div className="chart-container">
          <div className="section-title mb-3">
            <Map className="w-4 h-4 text-primary" strokeWidth={1.8} />
            遗址类型分布
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={typeDistribution}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
                fontSize={11}
                fill="#90caf9"
              >
                {typeDistribution.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="rgba(19,47,76,0.9)" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'rgba(19,47,76,0.95)',
                  border: '1px solid rgba(0,184,212,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 图表区域2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* 月度任务统计 */}
        <div className="chart-container">
          <div className="flex items-center justify-between mb-3">
            <div className="section-title">
              <Calendar className="w-4 h-4 text-primary" strokeWidth={1.8} />
              月度任务执行统计
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyMissions} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" vertical={false} />
              <XAxis dataKey="month" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(19,47,76,0.95)',
                  border: '1px solid rgba(0,184,212,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#e3f2fd',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="已完成" fill="#4ecdc4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="计划中" fill="#64b5f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 月度出水文物 */}
        <div className="chart-container">
          <div className="section-title mb-3">
            <TrendingUp className="w-4 h-4 text-primary" strokeWidth={1.8} />
            月度出水文物趋势
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthlyArtifacts} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="artGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffd93d" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#ffd93d" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" />
              <XAxis dataKey="month" stroke="#5c8ab5" fontSize={11} tickLine={false} />
              <YAxis stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(19,47,76,0.95)',
                  border: '1px solid rgba(0,184,212,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#e3f2fd',
                }}
              />
              <Area type="monotone" dataKey="count" name="出土件数" stroke="#ffd93d" fill="url(#artGrad)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 材质分布 TOP5 */}
        <div className="chart-container">
          <div className="section-title mb-3">
            <Gem className="w-4 h-4 text-primary" strokeWidth={1.8} />
            文物材质 TOP5
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={materialTop} layout="vertical" margin={{ top: 5, right: 10, left: 70, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" horizontal={false} />
              <XAxis type="number" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" stroke="#5c8ab5" fontSize={11} tickLine={false} axisLine={false} width={65} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(19,47,76,0.95)',
                  border: '1px solid rgba(0,184,212,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#e3f2fd',
                }}
              />
              <Bar dataKey="value" name="件数" radius={[0, 4, 4, 0]} barSize={16}>
                {materialTop.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 列表区域 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* 最近任务 */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="section-title text-base">
              <Clock className="w-4 h-4 text-primary" strokeWidth={1.8} />
              最近调查任务
            </div>
            <Link to="/missions" className="text-xs text-primary hover:underline">全部 →</Link>
          </div>
          <div className="space-y-2">
            {recentMissions.map(m => {
              const site = sites.find(s => s.id === m.siteId);
              const missionArtifactCount = artifacts.filter(a => a.missionId === m.id).length;
              const team = m.teamMembers.map(tm => tm.name).join('、');
              return (
                <Link
                  to={`/missions/${m.id}`}
                  key={m.id}
                  className="block p-3 rounded-lg border border-transparent hover:border-primary/30 hover:bg-primary/5 transition-all group"
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate group-hover:text-primary transition-colors">
                        {m.title}
                      </p>
                      <p className="text-[11px] text-text-muted mt-0.5">
                        {site?.name} · {team}
                      </p>
                    </div>
                    <span className={cn(
                      'badge shrink-0 ml-2',
                      siteStatusColors[m.status as keyof typeof siteStatusColors]
                    )}>
                      {siteStatusLabels[m.status as keyof typeof siteStatusLabels] ||
                        mission_status_labels(m.status)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-text-muted">
                    <span>{formatDateTime(m.createdAt)}</span>
                    <span className="flex items-center gap-1">
                      <Gem className="w-3 h-3" /> {missionArtifactCount} 件
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {m.teamMembers.length} 人
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 最新出水文物 */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="section-title text-base">
              <Gem className="w-4 h-4 text-primary" strokeWidth={1.8} />
              最新出水文物
            </div>
            <Link to="/artifacts" className="text-xs text-primary hover:underline">全部 →</Link>
          </div>
          <div className="space-y-2">
            {recentArtifacts.map(a => {
              const site = sites.find(s => s.id === a.siteId);
              return (
                <Link
                  to={`/artifacts/${a.id}`}
                  key={a.id}
                  className="block p-3 rounded-lg border border-transparent hover:border-primary/30 hover:bg-primary/5 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-bg-secondary/80 border border-border/60 shrink-0 overflow-hidden">
                      {a.photoUrl ? (
                        <img src={a.photoUrl} alt={a.code} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Gem className="w-4 h-4 text-text-muted" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-primary">{a.code}</span>
                        <span className={cn('tag', artifactStatusColors[a.status])}>
                          {artifactStatusLabels[a.status]}
                        </span>
                      </div>
                      <p className="text-sm text-text-primary mt-0.5 truncate">
                        {a.name || `${a.initialEra}·${a.material}`}
                      </p>
                      <p className="text-[11px] text-text-muted mt-0.5 truncate">
                        {site?.name} · 探方 {a.gridCode} · 埋深{a.depth}cm
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 活跃告警 */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="section-title text-base">
              <AlertTriangle className="w-4 h-4 text-primary" strokeWidth={1.8} />
              环境告警中心
            </div>
            <Link to="/environment" className="text-xs text-primary hover:underline">管理 →</Link>
          </div>
          <div className="space-y-2">
            {activeAlerts.length === 0 ? (
              <div className="p-8 text-center text-sm text-text-muted">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-success/15 flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                目前没有未处理的告警
              </div>
            ) : (
              activeAlerts.map(a => {
                const site = sites.find(s => s.id === a.siteId);
                return (
                  <div
                    key={a.id}
                    className={cn(
                      'p-3 rounded-lg border transition-all',
                      a.level === 'danger' ? 'bg-danger/8 border-danger/25' : 'bg-warning/8 border-warning/25'
                    )}
                  >
                    <div className="flex items-start gap-2 mb-1">
                      <span className={cn(
                        'w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 pulse-dot',
                        a.level === 'danger' ? 'text-danger' : 'text-warning'
                      )} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={cn('badge', alertLevelColors[a.level])}>
                            {alertLevelLabels[a.level]}
                          </span>
                          <span className="text-[10px] text-text-muted">
                            {alertTypeLabels[a.type]}
                          </span>
                          <span className={cn(
                            'ml-auto badge text-[10px] border',
                            a.status === 'pending'
                              ? 'bg-danger/15 text-danger border-danger/30'
                              : 'bg-primary/15 text-primary border-primary/30'
                          )}>
                            {a.status === 'pending' ? '待处理' : '已确认'}
                          </span>
                        </div>
                        <p className="text-xs text-text-primary mt-1.5 leading-snug">
                          {a.message}
                        </p>
                        <p className="text-[11px] text-text-muted mt-1.5">
                          {site?.name} · {formatDateTime(a.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 底部快捷区 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/sites" className="glass-card-hover p-4 block group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
              <Anchor className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-primary">遗址档案</p>
              <p className="text-xs text-text-muted mt-0.5">{sites.length} 条记录</p>
            </div>
          </div>
        </Link>
        <Link to="/lab" className="glass-card-hover p-4 block group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-success/15 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-primary">保护实验室</p>
              <p className="text-xs text-text-muted mt-0.5">{stats.inLabArtifacts} 件处理中</p>
            </div>
          </div>
        </Link>
        <Link to="/environment" className="glass-card-hover p-4 block group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-info/15 flex items-center justify-center">
              <Activity className="w-5 h-5 text-info" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-primary">环境监测</p>
              <p className="text-xs text-text-muted mt-0.5">{env.length} 条监测记录</p>
            </div>
          </div>
        </Link>
        <Link to="/reports" className="glass-card-hover p-4 block group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-warning/15 flex items-center justify-center">
              <FileText className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-primary">报告年鉴</p>
              <p className="text-xs text-text-muted mt-0.5">{reports.length} 份报告</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

function mission_status_labels(s: string) {
  const m: Record<string, string> = {
    planned: '已计划', ongoing: '进行中', completed: '已完成', cancelled: '已取消',
  };
  return m[s] || s;
}

export default Dashboard;
