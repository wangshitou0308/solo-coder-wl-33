import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Waves, Calendar, Edit3, Plus, Clock, Users,
  FileText, Anchor, Gem, AlertTriangle, Activity,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  siteTypeLabels, siteTypeColors, protectionLevelLabels, protectionLevelColors,
  siteStatusLabels, siteStatusColors, missionStatusLabels, missionStatusColors,
  artifactStatusColors,
} from '../../utils/constants';
import { formatCoordinate, formatDepth, formatDate, formatDateTime, calcDuration, cn } from '../../utils/format';
import GridMap from '../../components/features/GridMap';
import { Tabs, DataField } from '../../components/ui/Popover';

const SiteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sites = useAppStore(s => s.sites);
  const gridsAll = useAppStore(s => s.grids);
  const missionsAll = useAppStore(s => s.missions);
  const artifactsAll = useAppStore(s => s.artifacts);
  const alertsAll = useAppStore(s => s.alerts);
  const threatsAll = useAppStore(s => s.threatRecords);

  const siteId = id || '';
  const site = useMemo(() => sites.find(s => s.id === siteId), [sites, siteId]);
  const grids = useMemo(() => gridsAll.filter(g => g.siteId === siteId), [gridsAll, siteId]);
  const missions = useMemo(() => missionsAll
    .filter(m => m.siteId === siteId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [missionsAll, siteId]);
  const artifacts = useMemo(() => artifactsAll.filter(a => a.siteId === siteId), [artifactsAll, siteId]);
  const alerts = useMemo(() => alertsAll
    .filter(a => a.siteId === siteId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [alertsAll, siteId]);
  const threats = useMemo(() => threatsAll
    .filter(t => t.siteId === siteId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [threatsAll, siteId]);

  const [tab, setTab] = useState('overview');

  const stats = useMemo(() => ({
    pendingGrids: grids.filter(g => g.status === 'pending').length,
    progressGrids: grids.filter(g => g.status === 'in_progress').length,
    completedGrids: grids.filter(g => g.status === 'completed').length,
    activeAlerts: alerts.filter(a => a.status !== 'resolved').length,
    totalArtifacts: artifacts.length,
    totalMissionHours: missions.reduce((sum, m) => {
      try {
        return sum + Math.max(0, (new Date(m.timeOut).getTime() - new Date(m.timeIn).getTime()) / 3600000);
      } catch { return sum; }
    }, 0),
  }), [grids, alerts, artifacts, missions]);

  if (!site) {
    return (
      <div className="glass-card p-16 text-center">
        <Anchor className="w-16 h-16 text-text-muted/40 mx-auto mb-4" strokeWidth={1} />
        <p className="text-text-muted mb-4">未找到该遗址档案</p>
        <button onClick={() => navigate('/sites')} className="btn-primary text-sm">
          <ArrowLeft className="w-4 h-4" /> 返回遗址列表
        </button>
      </div>
    );
  }

  const pendingAlertCount = alerts.filter(a => a.status === 'pending').length;

  return (
    <div className="space-y-5">
      {/* 头部返回 */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/sites')}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-bg-secondary/50 border border-border hover:border-primary/40 hover:text-primary transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif text-2xl font-bold text-gradient-primary truncate">
              {site.name}
            </h1>
            <span className={cn('badge border', siteTypeColors[site.type])}>
              {siteTypeLabels[site.type]}
            </span>
            <span className={cn('badge border', protectionLevelColors[site.protectionLevel])}>
              {protectionLevelLabels[site.protectionLevel]}
            </span>
            <span className={cn('badge border', siteStatusColors[site.status])}>
              {siteStatusLabels[site.status]}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1 font-mono">
            档案编号：{site.code} · 创建于 {formatDate(site.createdAt)}
          </p>
        </div>
        <button className="btn-secondary text-sm hidden sm:flex">
          <Edit3 className="w-4 h-4" /> 编辑档案
        </button>
        <Link to={`/missions`} state={{ siteId: site.id }} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> 新建调查任务
        </Link>
      </div>

      {/* 快速统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">发掘探方</span>
            <Waves className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-bold text-primary font-serif">
            {stats.progressGrids}<span className="text-sm text-text-muted">/ {grids.length}</span>
          </p>
          <p className="text-[11px] text-text-muted mt-0.5">进行中 {stats.progressGrids} · 已完成 {stats.completedGrids}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">调查任务</span>
            <Clock className="w-4 h-4 text-info" />
          </div>
          <p className="text-2xl font-bold text-info font-serif">{missions.length}</p>
          <p className="text-[11px] text-text-muted mt-0.5">累计水下 {stats.totalMissionHours.toFixed(1)} 小时</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">出水文物</span>
            <Gem className="w-4 h-4 text-warning" />
          </div>
          <p className="text-2xl font-bold text-warning font-serif">{stats.totalArtifacts}</p>
          <p className="text-[11px] text-text-muted mt-0.5">分布于 {new Set(artifacts.map(a => a.gridCode)).size} 个探方</p>
        </div>
        <div className="glass-card p-4 relative">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">环境告警</span>
            <Activity className="w-4 h-4 text-danger" />
          </div>
          <p className="text-2xl font-bold text-danger font-serif">{stats.activeAlerts}</p>
          <p className="text-[11px] text-text-muted mt-0.5">
            待处理 {pendingAlertCount} · 威胁记录 {threats.length}
          </p>
          {pendingAlertCount > 0 && <span className="absolute top-3 right-3 pulse-dot text-danger" />}
        </div>
      </div>

      {/* Tab切换 */}
      <Tabs
        activeKey={tab}
        onChange={setTab}
        tabs={[
          { key: 'overview', label: '档案概览', icon: <FileText className="w-3.5 h-3.5" /> },
          { key: 'grids', label: '探方网格', icon: <Waves className="w-3.5 h-3.5" /> },
          { key: 'missions', label: '调查任务', icon: <Users className="w-3.5 h-3.5" /> },
          { key: 'artifacts', label: '文物清单', icon: <Gem className="w-3.5 h-3.5" /> },
          { key: 'alerts', label: '监测告警', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
        ]}
      />

      {/* === Tab: 档案概览 === */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* 左：基本信息 */}
          <div className="xl:col-span-2 space-y-5">
            <div className="glass-card p-5">
              <h3 className="section-title mb-4">基本信息</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                <DataField label="水下坐标" value={
                  <span className="font-mono text-sm">
                    {formatCoordinate(site.coordinate.latitude, site.coordinate.longitude)}
                  </span>
                } />
                <DataField label="水深范围" value={formatDepth(site.depthRange.min, site.depthRange.max)} />
                <DataField label="所属年代" value={<span className="text-warning">{site.era}</span>} />
                <DataField label="遗址类型" value={siteTypeLabels[site.type]} />
                <DataField label="保护级别" value={protectionLevelLabels[site.protectionLevel]} />
                <DataField label="发现时间" value={formatDate(site.discoveryDate)} />
                <DataField label="海底底质" value={site.seabedType} />
                <DataField label="网格配置" value={`${site.gridConfig.rows} × ${site.gridConfig.cols} (${site.gridConfig.unitSize}m/格)`} className="md:col-span-1" />
                <DataField label="工作状态" value={<span className={cn('badge border inline-flex', siteStatusColors[site.status])}>{siteStatusLabels[site.status]}</span>} />
              </div>

              <div className="mt-5 pt-4 border-t border-border/40">
                <div className="data-label mb-2 flex items-center gap-1">
                  <Waves className="w-3 h-3" /> 海流特点
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{site.currentFeature}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-border/40">
                <div className="data-label mb-2 flex items-center gap-1">
                  <FileText className="w-3 h-3" /> 遗址概述
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{site.description}</p>
              </div>
            </div>

            {/* 最近任务时间线 */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="section-title">历次调查任务时间线</h3>
                <Link to="/missions" state={{ siteId: site.id }} className="text-xs text-primary hover:underline">
                  查看全部 →
                </Link>
              </div>
              <div className="relative pl-6">
                <div className="absolute left-[9px] top-0 bottom-0 w-px bg-gradient-to-b from-primary/60 via-primary/30 to-transparent" />
                {missions.slice(0, 6).map((m, idx) => (
                  <div key={m.id} className="relative pb-5 last:pb-0">
                    <div className={cn(
                      'absolute -left-6 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center',
                      idx === 0 && m.status !== 'completed'
                        ? 'bg-primary border-primary-light animate-pulse-slow'
                        : 'bg-bg-primary border-primary/50'
                    )}>
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        idx === 0 ? 'bg-white' : 'bg-primary/70'
                      )} />
                    </div>
                    <Link to={`/missions/${m.id}`} className="block group p-3 rounded-lg hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs text-primary">{m.code}</span>
                            <span className={cn('tag', missionStatusColors[m.status])}>
                              {missionStatusLabels[m.status]}
                            </span>
                          </div>
                          <h4 className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors">
                            {m.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1.5 text-[11px] text-text-muted">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {formatDate(m.timeIn)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {calcDuration(m.timeIn, m.timeOut)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" /> {m.teamMembers.length} 人
                            </span>
                            <span className="flex items-center gap-1">
                              <Waves className="w-3 h-3" /> {m.maxDepth}m
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
                {missions.length === 0 && (
                  <div className="py-8 text-center text-sm text-text-muted">暂无调查任务</div>
                )}
              </div>
            </div>
          </div>

          {/* 右：侧栏 */}
          <div className="space-y-5">
            {/* 封面图 */}
            <div className="glass-card overflow-hidden">
              <div className="h-44 relative bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
                {site.photoUrl ? (
                  <img src={site.photoUrl} alt={site.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Anchor className="w-20 h-20 text-primary/30" strokeWidth={1} />
                  </div>
                )}
              </div>
              <div className="p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">建立档案</span>
                  <span className="text-text-secondary">{formatDate(site.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">已出水文物</span>
                  <span className="text-warning font-semibold">{artifacts.length} 件</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">累计潜水</span>
                  <span className="text-text-secondary">{missions.length} 次 / {stats.totalMissionHours.toFixed(1)} h</span>
                </div>
              </div>
            </div>

            {/* 威胁记录 */}
            <div className="glass-card p-4">
              <h3 className="section-title mb-3 text-base">
                <AlertTriangle className="w-4 h-4 text-danger" strokeWidth={1.8} />
                威胁与侵害记录
              </h3>
              {threats.length === 0 ? (
                <div className="py-6 text-center text-xs text-text-muted">暂无威胁记录</div>
              ) : (
                <div className="space-y-2">
                  {threats.slice(0, 3).map(t => (
                    <div key={t.id} className="p-2.5 rounded-lg bg-danger/5 border border-danger/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-danger">
                          {t.type === 'trawl_scratch' ? '拖网刮擦' : t.type === 'anchor_damage' ? '锚害' : t.type === 'pollution' ? '环境污染' : '自然因素'}
                        </span>
                        <span className="text-[10px] text-text-muted">{formatDate(t.date)}</span>
                      </div>
                      <p className="text-[11px] text-text-secondary line-clamp-2">{t.description}</p>
                    </div>
                  ))}
                </div>
              )}
              {pendingAlertCount > 0 && (
                <Link to="/environment" className="mt-3 block text-xs text-center text-primary hover:underline">
                  前往环境监测中心处理 {pendingAlertCount} 条告警 →
                </Link>
              )}
            </div>

            {/* 最新文物 */}
            <div className="glass-card p-4">
              <h3 className="section-title mb-3 text-base">
                <Gem className="w-4 h-4 text-warning" strokeWidth={1.8} />
                最近出水文物
              </h3>
              {artifacts.length === 0 ? (
                <div className="py-6 text-center text-xs text-text-muted">暂无出水文物</div>
              ) : (
                <div className="space-y-2">
                  {[...artifacts]
                    .sort((a, b) => b.extractedDate.localeCompare(a.extractedDate))
                    .slice(0, 4)
                    .map(a => (
                    <Link
                      to={`/artifacts/${a.id}`}
                      key={a.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-primary/5 group"
                    >
                      <div className="w-9 h-9 rounded bg-bg-secondary/60 border border-border/50 shrink-0 overflow-hidden">
                        {a.photoUrl ? (
                          <img src={a.photoUrl} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Gem className="w-3.5 h-3.5 text-text-muted" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono text-primary">{a.code}</p>
                        <p className="text-xs text-text-secondary truncate">{a.material} · 探方{a.gridCode}</p>
                      </div>
                      <span className={cn('tag text-[10px]', artifactStatusColors[a.status])}>
                        {a.disposition === 'extracted' ? '已提取' : a.disposition === 'desalinating' ? '脱盐中' : a.disposition === 'backfilled' ? '已回填' : '已转运'}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === Tab: 探方网格 === */}
      {tab === 'grids' && (
        <GridMap
          grids={grids}
          rows={site.gridConfig.rows}
          cols={site.gridConfig.cols}
          unitSize={site.gridConfig.unitSize}
        />
      )}

      {/* === Tab: 调查任务 === */}
      {tab === 'missions' && (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">任务编号</th>
                <th className="table-header">任务名称</th>
                <th className="table-header">潜水方式</th>
                <th className="table-header">日期时间</th>
                <th className="table-header">时长 / 深度</th>
                <th className="table-header">队员</th>
                <th className="table-header">文物</th>
                <th className="table-header">状态</th>
              </tr>
            </thead>
            <tbody>
              {missions.map(m => {
                const missionArtifacts = artifacts.filter(a => a.missionId === m.id).length;
                return (
                  <tr key={m.id} className="table-row">
                    <td className="table-cell">
                      <Link to={`/missions/${m.id}`} className="text-sm font-mono text-primary hover:underline">
                        {m.code}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <Link to={`/missions/${m.id}`} className="text-sm text-text-primary hover:text-primary block max-w-xs truncate">
                        {m.title}
                      </Link>
                    </td>
                    <td className="table-cell text-sm">
                      {m.diveType === 'scuba' ? '水肺' : m.diveType === 'surface_supplied' ? '水面供气' : m.diveType === 'saturation' ? '饱和' : '混合气'}
                    </td>
                    <td className="table-cell text-sm text-text-secondary whitespace-nowrap">
                      {formatDateTime(m.timeIn)}
                    </td>
                    <td className="table-cell text-sm text-text-secondary">
                      {calcDuration(m.timeIn, m.timeOut)} / {m.maxDepth}m
                    </td>
                    <td className="table-cell">
                      <div className="flex -space-x-1">
                        {m.teamMembers.slice(0, 3).map(tm => (
                          <div key={tm.id} className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/70 to-primary-dark border-2 border-bg-primary flex items-center justify-center text-[9px] text-white font-semibold" title={tm.name}>
                            {tm.name[0]}
                          </div>
                        ))}
                        {m.teamMembers.length > 3 && (
                          <div className="w-6 h-6 rounded-full bg-bg-secondary border-2 border-bg-primary flex items-center justify-center text-[9px] text-text-muted font-semibold">
                            +{m.teamMembers.length - 3}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell text-sm">
                      <span className="text-warning font-semibold">{missionArtifacts}</span> 件
                    </td>
                    <td className="table-cell">
                      <span className={cn('badge border', missionStatusColors[m.status])}>
                        {missionStatusLabels[m.status]}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {missions.length === 0 && (
                <tr><td colSpan={8} className="p-12 text-center text-sm text-text-muted">暂无调查任务</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* === Tab: 文物清单 === */}
      {tab === 'artifacts' && (
        <div className="glass-card overflow-hidden">
          <div className="p-3 border-b border-border/60 flex items-center justify-between">
            <span className="text-xs text-text-muted">共 {artifacts.length} 件出水文物</span>
            <Link to={`/artifacts`} state={{ siteId: site.id }} className="text-xs text-primary hover:underline">
              完整文物清单 →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">文物编号</th>
                  <th className="table-header">材质 / 断代</th>
                  <th className="table-header">探方 / 埋深</th>
                  <th className="table-header">出水日期</th>
                  <th className="table-header">去向</th>
                  <th className="table-header">工作状态</th>
                </tr>
              </thead>
              <tbody>
                {artifacts.slice(0, 50).map(a => (
                  <tr key={a.id} className="table-row">
                    <td className="table-cell">
                      <Link to={`/artifacts/${a.id}`} className="text-sm font-mono text-primary hover:underline">
                        {a.code}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <div>
                        <p className="text-sm text-text-primary">{a.material}</p>
                        <p className="text-[11px] text-text-muted">{a.initialEra}</p>
                      </div>
                    </td>
                    <td className="table-cell text-sm text-text-secondary">
                      <span className="font-mono">{a.gridCode}</span> · {a.depth}cm
                    </td>
                    <td className="table-cell text-sm text-text-secondary">{formatDate(a.extractedDate)}</td>
                    <td className="table-cell">
                      <span className={cn('badge border text-[11px]',
                        a.disposition === 'extracted' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' :
                        a.disposition === 'desalinating' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                        a.disposition === 'backfilled' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                        'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      )}>
                        {a.disposition === 'extracted' ? '已提取' : a.disposition === 'desalinating' ? '脱盐中' : a.disposition === 'backfilled' ? '已回填' : `转运: ${a.transferTo || '外单位'}`}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={cn('tag text-[11px]', artifactStatusColors[a.status])}>
                        {a.status === 'discovered' ? '已发现' : a.status === 'in_lab' ? '实验室处理' : a.status === 'conserved' ? '已保护' : a.status === 'stored' ? '已入库' : '已展出'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* === Tab: 监测告警 === */}
      {tab === 'alerts' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="glass-card p-4">
            <h3 className="section-title mb-4">环境告警记录</h3>
            {alerts.length === 0 ? (
              <div className="py-12 text-center text-sm text-text-muted">暂无告警记录</div>
            ) : (
              <div className="space-y-2">
                {alerts.map(a => (
                  <div key={a.id} className={cn(
                    'p-3 rounded-lg border transition-all',
                    a.level === 'danger' ? 'bg-danger/8 border-danger/25' : 'bg-warning/8 border-warning/25',
                    a.status === 'pending' && 'animate-pulse-slow'
                  )}>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className={cn('badge', a.level === 'danger' ? 'bg-danger/20 text-danger border-danger/30' : 'bg-warning/20 text-warning border-warning/30')}>
                          {a.level === 'danger' ? '危险' : '警告'}
                        </span>
                        <span className="text-xs font-medium text-text-primary">{a.message}</span>
                      </div>
                      <span className={cn('badge border text-[10px] whitespace-nowrap',
                        a.status === 'pending' ? 'bg-danger/15 text-danger border-danger/30' :
                        a.status === 'acknowledged' ? 'bg-primary/15 text-primary border-primary/30' :
                        'bg-success/15 text-success border-success/30'
                      )}>
                        {a.status === 'pending' ? '待处理' : a.status === 'acknowledged' ? '已确认' : '已解决'}
                      </span>
                    </div>
                    <div className="text-[11px] text-text-muted flex items-center gap-3">
                      <span>{formatDateTime(a.createdAt)}</span>
                      <span>实测值: <span className="text-text-secondary">{a.value}</span> / 阈值: {a.threshold}</span>
                    </div>
                    {a.resolution && (
                      <p className="text-[11px] text-success mt-1.5 pt-1.5 border-t border-success/20">
                        处置：{a.resolution}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card p-4">
            <h3 className="section-title mb-4">威胁与侵害记录</h3>
            {threats.length === 0 ? (
              <div className="py-12 text-center text-sm text-text-muted">暂无威胁记录</div>
            ) : (
              <div className="space-y-3">
                {threats.map(t => (
                  <div key={t.id} className="p-3 rounded-lg bg-danger/5 border border-danger/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-danger flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {t.type === 'trawl_scratch' ? '拖网刮擦' : t.type === 'anchor_damage' ? '锚害损伤' : t.type === 'pollution' ? '环境污染' : '自然因素'}
                      </span>
                      <span className="text-[11px] text-text-muted">{formatDate(t.date)}</span>
                    </div>
                    <p className="text-xs text-text-secondary mb-2 leading-relaxed">{t.description}</p>
                    <div className="space-y-1 text-[11px]">
                      <div>
                        <span className="text-text-muted">影响评估：</span>
                        <span className="text-text-secondary">{t.impactAssessment}</span>
                      </div>
                      <div>
                        <span className="text-text-muted">防护措施：</span>
                        <span className="text-text-secondary">{t.measures}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SiteDetail;
