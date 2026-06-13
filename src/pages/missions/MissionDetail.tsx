import { useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Waves, Thermometer, Eye, Gauge, Clock, Users,
  Anchor, Gem, User, Calendar, FileText, ChevronRight,
  Edit3, Plus, Camera,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  missionStatusLabels, missionStatusColors, diveTypeLabels,
  teamRoleLabels, teamRoleColors, dispositionLabels, dispositionColors,
  siteTypeLabels, siteTypeColors,
} from '../../utils/constants';
import { cn, formatDate, formatDateTime, formatTime, calcDuration } from '../../utils/format';
import { DataField } from '../../components/ui/Popover';
import { DiveMission } from '../../types';

const MissionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mission = useAppStore(s => s.missions.find(m => m.id === id)) as DiveMission | undefined;
  const getSiteById = useAppStore(s => s.getSiteById);
  const getArtifactsByMissionId = useAppStore(s => s.getArtifactsByMissionId);

  const site = useMemo(() => mission ? getSiteById(mission.siteId) : undefined, [mission, getSiteById]);
  const artifacts = useMemo(() => mission ? getArtifactsByMissionId(mission.id) : [], [mission, getArtifactsByMissionId]);

  if (!mission) {
    return (
      <div className="glass-card p-16 text-center">
        <Anchor className="w-16 h-16 text-text-muted/40 mx-auto mb-4" strokeWidth={1} />
        <p className="text-text-muted mb-4">未找到该调查任务档案</p>
        <button onClick={() => navigate('/missions')} className="btn-primary text-sm">
          <ArrowLeft className="w-4 h-4" /> 返回任务列表
        </button>
      </div>
    );
  }

  const duration = calcDuration(mission.timeIn, mission.timeOut);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/missions')}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-bg-secondary/50 border border-border hover:border-primary/40 hover:text-primary transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif text-2xl font-bold text-gradient-primary truncate">
              {mission.title}
            </h1>
            <span className={cn('badge border', missionStatusColors[mission.status])}>
              {missionStatusLabels[mission.status]}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-xs text-text-muted">
            <span className="font-mono">任务编号：{mission.code}</span>
            <span>创建于 {formatDate(mission.createdAt)}</span>
            {site && (
              <Link to={`/sites/${site.id}`} className="flex items-center gap-1 hover:text-primary transition-colors">
                <Anchor className="w-3 h-3" />
                <span className={cn('badge border text-[10px]', siteTypeColors[site.type])}>
                  {siteTypeLabels[site.type]}
                </span>
                <span>{site.name}</span>
              </Link>
            )}
          </div>
        </div>
        <button className="btn-secondary text-sm hidden sm:flex">
          <Edit3 className="w-4 h-4" /> 编辑
        </button>
        <Link to={`/artifacts`} state={{ missionId: mission.id }} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> 登记出水文物
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">最大深度</span>
            <Gauge className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-bold font-serif text-primary">{mission.maxDepth}<span className="text-sm text-text-muted font-normal ml-0.5">m</span></p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">水下时长</span>
            <Clock className="w-4 h-4 text-info" />
          </div>
          <p className="text-2xl font-bold font-serif text-info">{duration}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">水温</span>
            <Thermometer className="w-4 h-4 text-warning" />
          </div>
          <p className="text-2xl font-bold font-serif text-warning">{mission.waterTemp}<span className="text-sm text-text-muted font-normal ml-0.5">℃</span></p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-text-muted">能见度</span>
            <Eye className="w-4 h-4 text-success" />
          </div>
          <p className="text-2xl font-bold font-serif text-success">{mission.visibility}<span className="text-sm text-text-muted font-normal ml-0.5">m</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <div className="glass-card p-5">
            <h3 className="section-title mb-4">
              <Waves className="w-4 h-4 text-primary" strokeWidth={1.8} />
              潜水基本信息
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
              <DataField label="潜水方式" value={
                <span className="text-sm font-medium text-primary">{diveTypeLabels[mission.diveType]}</span>
              } />
              <DataField label="最大深度" value={`${mission.maxDepth} 米`} />
              <DataField label="水温" value={`${mission.waterTemp} ℃`} />
              <DataField label="能见度" value={`${mission.visibility} 米`} />
              <DataField label="下水时间" value={
                <span className="text-sm whitespace-nowrap">{formatDateTime(mission.timeIn)}</span>
              } />
              <DataField label="出水时间" value={
                <span className="text-sm whitespace-nowrap">{formatDateTime(mission.timeOut)}</span>
              } />
              <DataField label="水下时长" value={
                <span className="text-sm font-medium text-info">{duration}</span>
              } className="md:col-span-1" />
              <DataField label="减压方案" value={
                <p className="text-xs text-text-secondary leading-relaxed max-w-md">{mission.decoPlan}</p>
              } className="md:col-span-2" />
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">
                <Gem className="w-4 h-4 text-warning" strokeWidth={1.8} />
                文物发现记录
                <span className="ml-2 text-sm font-normal text-text-muted">（共 {artifacts.length} 件）</span>
              </h3>
              {artifacts.length > 0 && (
                <Link to={`/artifacts`} state={{ missionId: mission.id }} className="text-xs text-primary hover:underline">
                  查看完整清单 →
                </Link>
              )}
            </div>
            {artifacts.length === 0 ? (
              <div className="py-12 text-center">
                <Gem className="w-12 h-12 text-text-muted/30 mx-auto mb-3" strokeWidth={1} />
                <p className="text-sm text-text-muted">本次潜水暂未登记出水文物</p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-5 -mb-5">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="table-header !pl-5">文物</th>
                      <th className="table-header">探方 / 埋深</th>
                      <th className="table-header">材质 / 断代</th>
                      <th className="table-header">照片编号</th>
                      <th className="table-header !pr-5">去向</th>
                    </tr>
                  </thead>
                  <tbody>
                    {artifacts.map(a => (
                      <tr key={a.id} className="table-row group">
                        <td className="table-cell !pl-5">
                          <Link to={`/artifacts/${a.id}`} className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg bg-bg-secondary/60 border border-border/50 shrink-0 overflow-hidden">
                              {a.photoUrl ? (
                                <img src={a.photoUrl} className="w-full h-full object-cover" alt="" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Gem className="w-4 h-4 text-text-muted" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-primary truncate">{a.code}</p>
                              <p className="text-[11px] text-text-secondary truncate max-w-[140px]">{a.name || a.material}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="table-cell text-sm">
                          <div>
                            <p className="text-text-primary font-mono text-xs">{a.gridCode}</p>
                            <p className="text-[11px] text-text-muted">埋深 {a.depth}cm</p>
                          </div>
                        </td>
                        <td className="table-cell text-sm">
                          <div>
                            <p className="text-text-primary">{a.material}</p>
                            <p className="text-[11px] text-text-muted">{a.initialEra}</p>
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex flex-wrap gap-1">
                            {a.photoIds.length > 0 ? a.photoIds.slice(0, 3).map(pid => (
                              <span key={pid} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-bg-secondary/60 text-[10px] font-mono text-text-secondary">
                                <Camera className="w-2.5 h-2.5" />
                                {pid}
                              </span>
                            )) : (
                              <span className="text-[11px] text-text-muted">--</span>
                            )}
                            {a.photoIds.length > 3 && (
                              <span className="text-[10px] text-text-muted">+{a.photoIds.length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td className="table-cell !pr-5">
                          <span className={cn('badge border text-[11px]', dispositionColors[a.disposition])}>
                            {a.disposition === 'transferred' && a.transferTo
                              ? `转运: ${a.transferTo}`
                              : dispositionLabels[a.disposition]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="glass-card p-5">
            <h3 className="section-title mb-4">
              <FileText className="w-4 h-4 text-info" strokeWidth={1.8} />
              任务备注与活动时间线
            </h3>
            <div className="relative pl-6">
              <div className="absolute left-[9px] top-0 bottom-0 w-px bg-gradient-to-b from-primary/60 via-primary/30 to-transparent" />

              <div className="relative pb-5">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 bg-bg-primary border-info/50 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-info" />
                </div>
                <div className="p-3 rounded-lg bg-info/5 border border-info/15">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-info">任务创建</span>
                    <span className="text-[11px] text-text-muted whitespace-nowrap">{formatDateTime(mission.createdAt)}</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    潜水任务计划制定完成，分配队员与装备，确认作业区域与安全预案。
                  </p>
                </div>
              </div>

              <div className="relative pb-5">
                <div className={cn(
                  'absolute -left-6 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center',
                  mission.status === 'planned'
                    ? 'bg-bg-primary border-warning animate-pulse-slow'
                    : 'bg-bg-primary border-primary/60'
                )}>
                  <div className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    mission.status === 'planned' ? 'bg-warning' : 'bg-primary/80'
                  )} />
                </div>
                <div className={cn(
                  'p-3 rounded-lg border',
                  mission.status === 'planned'
                    ? 'bg-warning/5 border-warning/15'
                    : 'bg-primary/5 border-primary/15'
                )}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={cn(
                      'text-xs font-semibold',
                      mission.status === 'planned' ? 'text-warning' : 'text-primary'
                    )}>下水作业</span>
                    <span className="text-[11px] text-text-muted whitespace-nowrap">
                      {formatDate(mission.timeIn)} {formatTime(mission.timeIn)} ~ {formatTime(mission.timeOut)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2 text-[11px] text-text-muted">
                    <span>潜水方式：<span className="text-text-secondary">{diveTypeLabels[mission.diveType]}</span></span>
                    <span>最大深度：<span className="text-text-secondary">{mission.maxDepth}m</span></span>
                    <span>时长：<span className="text-text-secondary">{duration}</span></span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">{mission.notes}</p>
                </div>
              </div>

              {(mission.status === 'completed' || mission.status === 'ongoing') && artifacts.length > 0 && (
                <div className="relative pb-5">
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 bg-bg-primary border-success/50 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-success" />
                  </div>
                  <div className="p-3 rounded-lg bg-success/5 border border-success/15">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-success">文物出水登记</span>
                      <span className="text-[11px] text-text-muted whitespace-nowrap">
                        {formatDateTime(artifacts[0].extractedDate)}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      本次潜水共出水文物 <span className="text-warning font-semibold">{artifacts.length}</span> 件，
                      分布于 <span className="text-primary font-medium">{new Set(artifacts.map(a => a.gridCode)).size}</span> 个探方。
                      出水文物已按流程登记编号、拍摄存档、标注去向。
                    </p>
                  </div>
                </div>
              )}

              {mission.status === 'completed' && (
                <div className="relative pb-0">
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 bg-bg-primary border-gray-500/50 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  </div>
                  <div className="p-3 rounded-lg bg-gray-500/5 border border-gray-500/20">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-gray-300">任务归档</span>
                      <span className="text-[11px] text-text-muted whitespace-nowrap">{formatDate(mission.timeOut)}</span>
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      潜水任务完成，资料整理归档，文物移交保护实验室处理，报告撰写中。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {site && (
            <Link to={`/sites/${site.id}`} className="glass-card overflow-hidden block group">
              <div className="h-32 relative bg-gradient-to-br from-primary/30 via-primary/10 to-transparent overflow-hidden">
                {site.photoUrl ? (
                  <img src={site.photoUrl} alt={site.name} className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Anchor className="w-16 h-16 text-primary/30" strokeWidth={1} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn('badge border text-[10px]', siteTypeColors[site.type])}>
                      {siteTypeLabels[site.type]}
                    </span>
                  </div>
                  <p className="font-serif text-base font-semibold text-text-primary group-hover:text-gradient-primary transition-all line-clamp-1">
                    {site.name}
                  </p>
                </div>
              </div>
              <div className="p-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">水深范围</span>
                  <span className="text-text-secondary">{site.depthRange.min} ~ {site.depthRange.max}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">所属年代</span>
                  <span className="text-warning">{site.era}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">累计出水文物</span>
                  <span className="text-warning font-semibold">
                    {useAppStore.getState().getArtifactsBySiteId(site.id).length} 件
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="glass-card p-4">
            <h3 className="section-title text-base mb-3">
              <Users className="w-4 h-4 text-primary" strokeWidth={1.8} />
              队员角色分工
              <span className="ml-1.5 text-sm font-normal text-text-muted">（{mission.teamMembers.length}人）</span>
            </h3>
            <div className="space-y-2.5">
              {mission.teamMembers.map(tm => (
                <div key={tm.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-bg-secondary/30 hover:bg-bg-secondary/50 transition-colors">
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary/70 to-primary-dark border-2 border-primary/30 flex items-center justify-center text-sm text-white font-bold shadow-lg">
                      {tm.name[0]}
                    </div>
                    <div className={cn(
                      'absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-bg-primary flex items-center justify-center',
                      tm.role === 'lead' ? 'bg-red-500' :
                      tm.role === 'photographer' ? 'bg-purple-500' :
                      tm.role === 'safety' ? 'bg-yellow-500' :
                      tm.role === 'support' ? 'bg-gray-500' :
                      'bg-cyan-500'
                    )}>
                      <User className="w-2 h-2 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary">{tm.name}</p>
                    <span className={cn('tag text-[10px] inline-flex mt-0.5', teamRoleColors[tm.role])}>
                      {teamRoleLabels[tm.role]}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted" />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-4">
            <h3 className="section-title text-base mb-3">
              <FileText className="w-4 h-4 text-info" strokeWidth={1.8} />
              潜水作业摘要
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-bg-secondary/40">
                <div className="flex items-center gap-1.5 text-text-muted mb-1">
                  <Calendar className="w-3 h-3" /> 作业日期
                </div>
                <p className="text-sm text-text-primary font-medium">{formatDate(mission.timeIn)}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-bg-secondary/40">
                <div className="flex items-center gap-1.5 text-text-muted mb-1">
                  <Gauge className="w-3 h-3" /> 环境参数
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <span>深度 <span className="text-primary">{mission.maxDepth}m</span></span>
                  <span>水温 <span className="text-warning">{mission.waterTemp}℃</span></span>
                  <span>能见度 <span className="text-success">{mission.visibility}m</span></span>
                  <span>时长 <span className="text-info">{duration}</span></span>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-bg-secondary/40">
                <div className="flex items-center gap-1.5 text-text-muted mb-1">
                  <Gem className="w-3 h-3" /> 作业成果
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">出水文物</span>
                  <span className="text-warning font-bold">{artifacts.length} 件</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MissionDetail;
