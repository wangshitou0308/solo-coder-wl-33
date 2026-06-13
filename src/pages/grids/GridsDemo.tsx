import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor, ChevronDown, Grid3X3, Gem, Clock, Users,
  Calendar, Waves, FileText, Activity,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  gridStatusLabels, siteTypeLabels, siteTypeColors,
  missionStatusLabels, missionStatusColors,
} from '../../utils/constants';
import { cn, formatDate, formatDateTime } from '../../utils/format';
import GridMap from '../../components/features/GridMap';

const GridsDemo = () => {
  const sites = useAppStore(s => s.sites);
  const gridsAll = useAppStore(s => s.grids);
  const missionsAll = useAppStore(s => s.missions);
  const artifactsAll = useAppStore(s => s.artifacts);
  const [selectedSiteId, setSelectedSiteId] = useState<string>(sites[0]?.id || '');
  const [siteDropdownOpen, setSiteDropdownOpen] = useState(false);

  const selectedSite = useMemo(() => sites.find(s => s.id === selectedSiteId), [sites, selectedSiteId]);
  const grids = useMemo(() => gridsAll.filter(g => g.siteId === selectedSiteId), [gridsAll, selectedSiteId]);
  const missions = useMemo(() => missionsAll
    .filter(m => m.siteId === selectedSiteId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [missionsAll, selectedSiteId]);
  const artifacts = useMemo(() => artifactsAll.filter(a => a.siteId === selectedSiteId),
    [artifactsAll, selectedSiteId]);

  const gridStats = useMemo(() => {
    const stats = { pending: 0, in_progress: 0, completed: 0, backfilled: 0, totalArtifacts: 0 };
    grids.forEach(g => {
      stats[g.status]++;
      stats.totalArtifacts += g.artifactCount;
    });
    return stats;
  }, [grids]);

  const recentActivities = useMemo(() => {
    return [...missions]
      .sort((a, b) => new Date(b.timeIn).getTime() - new Date(a.timeIn).getTime())
      .slice(0, 6);
  }, [missions]);

  const progressPercent = grids.length > 0
    ? Math.round(((gridStats.completed + gridStats.backfilled) / grids.length) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">探方管理中心</h1>
          <p className="text-sm text-text-muted mt-1">
            网格化考古发掘进度追踪与探方状态管理
          </p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm text-text-muted flex items-center gap-1.5">
            <Anchor className="w-4 h-4" /> 当前遗址:
          </span>
          <div className="relative">
            <button
              onClick={() => setSiteDropdownOpen(!siteDropdownOpen)}
              className="flex items-center gap-2 px-4 h-10 rounded-lg bg-bg-secondary/60 border border-border hover:border-primary/40 hover:text-primary transition-all text-sm font-medium min-w-[280px] justify-between"
            >
              <span className="flex items-center gap-2">
                {selectedSite && (
                  <span className={cn('badge border text-[10px]', siteTypeColors[selectedSite.type])}>
                    {siteTypeLabels[selectedSite.type]}
                  </span>
                )}
                <span className="text-text-primary">{selectedSite?.name || '请选择遗址'}</span>
              </span>
              <ChevronDown className={cn('w-4 h-4 text-text-muted transition-transform', siteDropdownOpen && 'rotate-180')} />
            </button>
            {siteDropdownOpen && (
              <div className="absolute z-20 top-full left-0 mt-1 w-full glass-card p-1.5 shadow-glow max-h-80 overflow-y-auto">
                {sites.map(site => (
                  <button
                    key={site.id}
                    onClick={() => { setSelectedSiteId(site.id); setSiteDropdownOpen(false); }}
                    className={cn(
                      'w-full px-3 py-2.5 text-left rounded flex items-start gap-2 transition-all',
                      selectedSiteId === site.id
                        ? 'bg-primary/15 text-primary'
                        : 'hover:bg-primary/10 text-text-secondary'
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={cn('badge border text-[10px]', siteTypeColors[site.type])}>
                          {siteTypeLabels[site.type]}
                        </span>
                        <span className="text-sm font-medium truncate">{site.name}</span>
                      </div>
                      <p className="text-[11px] text-text-muted font-mono truncate">
                        {site.code} · {site.gridConfig.rows}×{site.gridConfig.cols} = {site.gridConfig.rows * site.gridConfig.cols} 探方
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedSite && (
            <div className="flex items-center gap-3 text-xs text-text-muted ml-auto">
              <span className="flex items-center gap-1">
                <Waves className="w-3.5 h-3.5" /> 水深 {selectedSite.depthRange.min}~{selectedSite.depthRange.max}m
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> 发现于 {formatDate(selectedSite.discoveryDate)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="glass-card p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gray-500/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted">未发掘探方</span>
            <div className="w-8 h-8 rounded-lg bg-gray-500/15 flex items-center justify-center">
              <Grid3X3 className="w-4 h-4 text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-bold font-serif text-gray-300">{gridStats.pending}</p>
          <p className="text-[11px] text-text-muted mt-0.5">
            占比 {grids.length > 0 ? Math.round(gridStats.pending / grids.length * 100) : 0}%
          </p>
        </div>
        <div className="glass-card p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted">发掘进行中</span>
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary" />
            </div>
          </div>
          <p className="text-2xl font-bold font-serif text-primary">{gridStats.in_progress}</p>
          <p className="text-[11px] text-text-muted mt-0.5">
            占比 {grids.length > 0 ? Math.round(gridStats.in_progress / grids.length * 100) : 0}%
          </p>
          {gridStats.in_progress > 0 && <span className="absolute top-3 right-3 pulse-dot text-primary" />}
        </div>
        <div className="glass-card p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-success/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted">已完成 / 已回填</span>
            <div className="w-8 h-8 rounded-lg bg-success/15 flex items-center justify-center">
              <Gem className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold font-serif text-success">
            {gridStats.completed + gridStats.backfilled}
          </p>
          <p className="text-[11px] text-text-muted mt-0.5">
            完成 {gridStats.completed} · 回填 {gridStats.backfilled}
          </p>
        </div>
        <div className="glass-card p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-warning/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted">累计出土文物</span>
            <div className="w-8 h-8 rounded-lg bg-warning/15 flex items-center justify-center">
              <Gem className="w-4 h-4 text-warning" />
            </div>
          </div>
          <p className="text-2xl font-bold font-serif text-warning">{gridStats.totalArtifacts}</p>
          <p className="text-[11px] text-text-muted mt-0.5">
            分布于 {new Set(artifacts.map(a => a.gridCode)).size} 个探方
          </p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text-primary">整体发掘进度</span>
            <span className="text-xs text-text-muted">（含已回填）</span>
          </div>
          <span className="text-lg font-bold font-serif text-primary">{progressPercent}%</span>
        </div>
        <div className="h-3 rounded-full bg-bg-secondary/60 overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-gray-500/50 to-gray-400/50"
            style={{ width: `${grids.length > 0 ? gridStats.pending / grids.length * 100 : 0}%` }}
            title={`未发掘 ${gridStats.pending}`}
          />
          <div
            className="h-full bg-gradient-to-r from-primary/70 to-primary-light animate-pulse-slow"
            style={{ width: `${grids.length > 0 ? gridStats.in_progress / grids.length * 100 : 0}%` }}
            title={`进行中 ${gridStats.in_progress}`}
          />
          <div
            className="h-full bg-gradient-to-r from-success/70 to-success"
            style={{ width: `${grids.length > 0 ? (gridStats.completed + gridStats.backfilled) / grids.length * 100 : 0}%` }}
            title={`完成/回填 ${gridStats.completed + gridStats.backfilled}`}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[10px] text-text-muted">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-500/50" /> 未发掘</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary" /> 进行中</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success" /> 已完成</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          {selectedSite && (
            <GridMap
              grids={grids}
              rows={selectedSite.gridConfig.rows}
              cols={selectedSite.gridConfig.cols}
              unitSize={selectedSite.gridConfig.unitSize}
            />
          )}
        </div>

        <div className="space-y-5">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title text-base">
                <Clock className="w-4 h-4 text-primary" strokeWidth={1.8} />
                最近发掘活动
              </h3>
              {recentActivities.length > 0 && (
                <Link to="/missions" state={{ siteId: selectedSiteId }} className="text-[11px] text-primary hover:underline">
                  全部任务 →
                </Link>
              )}
            </div>
            {recentActivities.length === 0 ? (
              <div className="py-10 text-center text-xs text-text-muted">
                该遗址暂无调查任务记录
              </div>
            ) : (
              <div className="relative pl-5">
                <div className="absolute left-[7px] top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-border/60 to-transparent" />
                {recentActivities.map((m, idx) => (
                  <div key={m.id} className="relative pb-4 last:pb-0">
                    <div className={cn(
                      'absolute -left-5 top-1 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center',
                      idx === 0 && m.status !== 'completed'
                        ? 'bg-primary border-primary-light animate-pulse-slow'
                        : 'bg-bg-primary border-primary/40'
                    )}>
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        m.status === 'completed' ? 'bg-success/70' : m.status === 'ongoing' ? 'bg-primary' : 'bg-gray-400'
                      )} />
                    </div>
                    <Link to={`/missions/${m.id}`} className="block group p-2.5 rounded-lg hover:bg-primary/5 border border-transparent hover:border-primary/15 transition-all -mr-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-[11px] text-primary">{m.code}</span>
                        <span className={cn('tag text-[10px]', missionStatusColors[m.status])}>
                          {missionStatusLabels[m.status]}
                        </span>
                      </div>
                      <p className="text-xs text-text-primary group-hover:text-primary transition-colors line-clamp-1 font-medium">
                        {m.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-[10px] text-text-muted">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="w-2.5 h-2.5" /> {formatDate(m.timeIn)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Users className="w-2.5 h-2.5" /> {m.teamMembers.length}人
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Waves className="w-2.5 h-2.5" /> {m.maxDepth}m
                        </span>
                        {artifacts.filter(a => a.missionId === m.id).length > 0 && (
                          <span className="flex items-center gap-0.5 text-warning">
                            <Gem className="w-2.5 h-2.5" /> {artifacts.filter(a => a.missionId === m.id).length}件
                          </span>
                        )}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card p-4">
            <h3 className="section-title text-base mb-3">
              <FileText className="w-4 h-4 text-info" strokeWidth={1.8} />
              探方状态说明
            </h3>
            <div className="space-y-2.5">
              {(['pending', 'in_progress', 'completed', 'backfilled'] as const).map(s => (
                <div key={s} className="flex items-start gap-2.5 p-2 rounded-lg bg-bg-secondary/30">
                  <span className={cn(
                    'w-5 h-5 rounded border shrink-0 mt-0.5',
                    s === 'pending' ? 'bg-grid-pending border-grid-pending/50' :
                    s === 'in_progress' ? 'bg-grid-progress border-grid-progress/50' :
                    s === 'completed' ? 'bg-grid-completed border-grid-completed/50' :
                    'bg-grid-backfilled border-grid-backfilled/50'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text-primary">{gridStatusLabels[s]}</p>
                    <p className="text-[10px] text-text-muted leading-relaxed">
                      {s === 'pending' && '尚未开始发掘作业的探方，等待排期分配。'}
                      {s === 'in_progress' && '正在进行水下清理、测绘与文物提取作业。'}
                      {s === 'completed' && '发掘工作完成，资料整理完毕，文物已提取。'}
                      {s === 'backfilled' && '为保护现场原貌进行保护性回填处理。'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GridsDemo;
