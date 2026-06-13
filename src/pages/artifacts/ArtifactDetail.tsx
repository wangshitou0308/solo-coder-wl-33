import { useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Anchor, Gem, Calendar, Camera, User, Clock,
  Droplets, Sparkles, Shield, Wind, Puzzle,
  Thermometer, Droplet, AlertCircle, CheckCircle2,
  ChevronRight, FileText, Edit3, Archive, MapPin,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  dispositionLabels, dispositionColors, artifactStatusLabels, artifactStatusColors,
  conservationStepLabels, conservationStepIcons,
  stabilityLabels, stabilityColors, storageTypeLabels,
  siteTypeLabels, siteTypeColors, diveTypeLabels,
} from '../../utils/constants';
import { cn, formatDate, formatDateTime, getInitials } from '../../utils/format';
import { DataField } from '../../components/ui/Popover';
import { Artifact, ConservationStep, ConservationStepType } from '../../types';

const STEP_ICONS: Record<ConservationStepType, any> = {
  desalination: Droplets,
  cleaning: Sparkles,
  reinforcement: Shield,
  dehydration: Wind,
  reconstruction: Puzzle,
};

const STEP_ORDER: ConservationStepType[] = ['desalination', 'cleaning', 'reinforcement', 'dehydration', 'reconstruction'];

const ArtifactDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const artifact = useAppStore(s => s.artifacts.find(a => a.id === id)) as Artifact | undefined;
  const getSiteById = useAppStore(s => s.getSiteById);
  const getConservationByArtifactId = useAppStore(s => s.getConservationByArtifactId);
  const missions = useAppStore(s => s.missions);

  const site = useMemo(() => artifact ? getSiteById(artifact.siteId) : undefined, [artifact, getSiteById]);
  const conservation = useMemo(() => artifact ? getConservationByArtifactId(artifact.id) : undefined, [artifact, getConservationByArtifactId]);
  const mission = useMemo(() => artifact ? missions.find(m => m.id === artifact.missionId) : undefined, [artifact, missions]);

  if (!artifact) {
    return (
      <div className="glass-card p-16 text-center">
        <Gem className="w-16 h-16 text-text-muted/40 mx-auto mb-4" strokeWidth={1} />
        <p className="text-text-muted mb-4">未找到该文物档案</p>
        <button onClick={() => navigate('/artifacts')} className="btn-primary text-sm">
          <ArrowLeft className="w-4 h-4" /> 返回文物列表
        </button>
      </div>
    );
  }

  const stepsByType = new Map<ConservationStepType, ConservationStep>();
  conservation?.steps.forEach(s => stepsByType.set(s.type, s));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/artifacts')}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-bg-secondary/50 border border-border hover:border-primary/40 hover:text-primary transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif text-2xl font-bold text-gradient-primary truncate">
              {artifact.name || artifact.material}
            </h1>
            <span className={cn('badge border', dispositionColors[artifact.disposition])}>
              {artifact.disposition === 'transferred' && artifact.transferTo
                ? `转运: ${artifact.transferTo}`
                : dispositionLabels[artifact.disposition]}
            </span>
            <span className={cn('tag', artifactStatusColors[artifact.status])}>
              {artifactStatusLabels[artifact.status]}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1 font-mono">
            文物编号：{artifact.code} · 出水于 {formatDate(artifact.extractedDate)}
          </p>
        </div>
        <button className="btn-secondary text-sm hidden sm:flex">
          <Edit3 className="w-4 h-4" /> 编辑档案
        </button>
        <button className="btn-primary text-sm">
          <FileText className="w-4 h-4" /> 生成报告
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <div className="glass-card overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-0">
              <div className="md:col-span-2 relative bg-gradient-to-br from-warning/20 via-primary/10 to-transparent">
                <div className="aspect-[4/3] md:aspect-auto md:h-full relative overflow-hidden">
                  {artifact.photoUrl ? (
                    <img src={artifact.photoUrl} alt={artifact.code} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gem className="w-24 h-24 text-warning/30" strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/60 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black/50 backdrop-blur flex items-center justify-center">
                      <Camera className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs text-white/80">
                      主图 · {artifact.photoIds[0] || '未命名'}
                    </span>
                    <span className="ml-auto text-xs text-white/60">
                      共 {artifact.photoIds.length} 张照片
                    </span>
                  </div>
                </div>

                <div className="md:hidden p-4 border-t border-border/40">
                  <div className="flex flex-wrap gap-1.5">
                    {artifact.photoIds.map((pid, i) => (
                      <div key={i} className="w-14 h-14 rounded-lg bg-bg-secondary/60 border border-border/50 overflow-hidden">
                        {i === 0 && artifact.photoUrl ? (
                          <img src={artifact.photoUrl} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Camera className="w-4 h-4 text-text-muted" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 p-5">
                <div className="mb-4 pb-4 border-b border-border/40">
                  <p className="text-xs text-text-muted mb-1 font-mono">{artifact.code}</p>
                  <h2 className="font-serif text-xl font-bold text-text-primary mb-1">
                    {artifact.name || artifact.material}
                  </h2>
                  <p className="text-xs text-warning">{artifact.initialEra}</p>
                </div>

                <div className="grid grid-cols-2 gap-x-5 gap-y-4 mb-4">
                  <DataField label="材质类型" value={<span className="text-primary font-medium">{artifact.material}</span>} />
                  <DataField label="所属年代" value={<span className="text-warning">{artifact.initialEra}</span>} />
                  <DataField label="所属遗址" value={
                    site ? (
                      <Link to={`/sites/${site.id}`} className="flex items-center gap-1.5 text-primary hover:underline text-sm">
                        <Anchor className="w-3 h-3" />
                        <span className="truncate max-w-[140px]">{site.name}</span>
                      </Link>
                    ) : '--'
                  } />
                  <DataField label="探方编号" value={<span className="font-mono text-sm">{artifact.gridCode}</span>} />
                  <DataField label="发掘任务" value={
                    mission ? (
                      <Link to={`/missions/${mission.id}`} className="flex items-center gap-1.5 text-primary hover:underline text-sm">
                        <Archive className="w-3 h-3" />
                        <span className="truncate max-w-[140px]">{mission.code}</span>
                      </Link>
                    ) : '--'
                  } />
                  <DataField label="出土深度" value={`${artifact.depth} 厘米`} />
                  <DataField label="出水日期" value={formatDate(artifact.extractedDate)} />
                  <DataField label="照片编号" value={
                    <div className="flex flex-wrap gap-1">
                      {artifact.photoIds.slice(0, 3).map((pid, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-bg-secondary/60 text-[10px] font-mono text-text-secondary">
                          <Camera className="w-2.5 h-2.5" /> {pid}
                        </span>
                      ))}
                      {artifact.photoIds.length > 3 && (
                        <span className="text-[10px] text-text-muted">+{artifact.photoIds.length - 3}</span>
                      )}
                    </div>
                  } />
                </div>

                <div className="pt-4 border-t border-border/40">
                  <div className="data-label mb-2 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> 文物描述
                  </div>
                  <p className="text-sm text-text-secondary leading-relaxed">{artifact.description}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="section-title text-base mb-1">
                  <Sparkles className="w-4 h-4 text-primary" strokeWidth={1.8} />
                  保护修复流程
                </h3>
                <p className="text-[11px] text-text-muted">
                  标准5步保护流程 · 已完成 {conservation?.steps.filter(s => s.endTime).length || 0} / {STEP_ORDER.length} 步
                </p>
              </div>
              {conservation && (
                <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg border',
                  conservation.stabilityAssessment === 'stable' ? 'bg-success/10 border-success/30' :
                  conservation.stabilityAssessment === 'needs_attention' ? 'bg-warning/10 border-warning/30' :
                  'bg-danger/10 border-danger/30'
                )}>
                  {conservation.stabilityAssessment === 'stable' ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <AlertCircle className={cn('w-4 h-4', stabilityColors[conservation.stabilityAssessment])} />
                  )}
                  <span className={cn('text-xs font-medium', stabilityColors[conservation.stabilityAssessment])}>
                    {stabilityLabels[conservation.stabilityAssessment]}
                  </span>
                </div>
              )}
            </div>

            {!conservation ? (
              <div className="py-12 text-center">
                <Sparkles className="w-12 h-12 text-text-muted/30 mx-auto mb-3" strokeWidth={1} />
                <p className="text-sm text-text-muted">尚未建立保护修复档案</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative flex items-center justify-between px-2 mb-6">
                  <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-1 bg-bg-secondary/60 rounded-full" />
                  <div
                    className="absolute left-2 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-primary to-success rounded-full transition-all"
                    style={{
                      width: `${(conservation.steps.filter(s => s.endTime).length / STEP_ORDER.length) * 100}%`
                    }}
                  />
                  {STEP_ORDER.map((stepType, idx) => {
                    const step = stepsByType.get(stepType);
                    const completed = !!step?.endTime;
                    const StepIcon = STEP_ICONS[stepType];
                    return (
                      <div key={stepType} className="relative z-10 flex flex-col items-center">
                        <div className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all shadow-lg',
                          completed
                            ? 'bg-success text-white border-success'
                            : step
                              ? 'bg-primary text-white border-primary animate-pulse-slow'
                              : 'bg-bg-primary border-border/60 text-text-muted'
                        )}>
                          <StepIcon className="w-4 h-4" strokeWidth={2} />
                        </div>
                        <span className={cn(
                          'mt-2 text-[10px] font-medium whitespace-nowrap',
                          completed ? 'text-success' : step ? 'text-primary' : 'text-text-muted'
                        )}>
                          {conservationStepLabels[stepType]}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {STEP_ORDER.map((stepType) => {
                  const step = stepsByType.get(stepType);
                  const StepIcon = STEP_ICONS[stepType];
                  const completed = !!step?.endTime;

                  return (
                    <div key={stepType} className={cn(
                      'rounded-xl border overflow-hidden transition-all',
                      step
                        ? completed
                          ? 'bg-success/5 border-success/20'
                          : 'bg-primary/5 border-primary/25'
                        : 'bg-bg-secondary/30 border-border/30 opacity-60'
                    )}>
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-inherit/40">
                        <div className={cn(
                          'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                          completed ? 'bg-success/20 text-success' :
                          step ? 'bg-primary/20 text-primary' :
                          'bg-bg-secondary/60 text-text-muted'
                        )}>
                          <StepIcon className="w-4.5 h-4.5" strokeWidth={2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-semibold text-text-primary">
                              {conservationStepLabels[stepType]}
                            </h4>
                            <span className={cn(
                              'badge text-[10px] border',
                              completed ? 'bg-success/20 text-success border-success/30' :
                              step ? 'bg-primary/20 text-primary border-primary/30' :
                              'bg-gray-500/15 text-gray-400 border-gray-500/30'
                            )}>
                              {completed ? '已完成' : step ? '进行中' : '未开始'}
                            </span>
                          </div>
                          {step && (
                            <div className="flex items-center gap-3 mt-0.5 text-[11px] text-text-muted">
                              <span className="flex items-center gap-1">
                                <User className="w-2.5 h-2.5" /> {step.operator}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {formatDateTime(step.startTime)}
                                {step.endTime && ` ~ ${formatDate(step.endTime)}`}
                              </span>
                            </div>
                          )}
                        </div>
                        <ChevronRight className={cn(
                          'w-4 h-4 shrink-0 transition-transform',
                          step ? 'text-text-muted' : 'text-text-muted/40'
                        )} />
                      </div>

                      {step && (
                        <div className="px-4 py-3.5 space-y-3">
                          {step.chemicals.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] text-text-muted flex items-center gap-1 shrink-0">
                                <Droplet className="w-3 h-3" /> 使用药剂：
                              </span>
                              {step.chemicals.map((c, i) => (
                                <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-info/15 text-info border border-info/25 text-[10px]">
                                  {c.name}
                                  <span className="text-info/70">({c.concentration})</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {(step.beforePhotos.length > 0 || step.afterPhotos.length > 0) && (
                            <div>
                              <p className="text-[11px] text-text-muted mb-1.5">前后对照照片：</p>
                              <div className="flex flex-wrap items-center gap-3">
                                {step.beforePhotos.length > 0 && (
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] text-text-muted">处理前</span>
                                    <div className="flex gap-1">
                                      {step.beforePhotos.slice(0, 3).map((p, i) => (
                                        <div key={`b-${i}`} className="w-14 h-14 rounded-lg bg-bg-secondary/60 border border-border/50 overflow-hidden">
                                          <div className="w-full h-full flex items-center justify-center">
                                            <Camera className="w-4 h-4 text-text-muted/60" />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {step.afterPhotos.length > 0 && (
                                  <>
                                    <ArrowLeft className="w-4 h-4 text-text-muted/40 rotate-180" />
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[10px] text-text-muted">处理后</span>
                                      <div className="flex gap-1">
                                        {step.afterPhotos.slice(0, 3).map((p, i) => (
                                          <div key={`a-${i}`} className="w-14 h-14 rounded-lg bg-success/10 border border-success/30 overflow-hidden">
                                            <div className="w-full h-full flex items-center justify-center">
                                              <Camera className="w-4 h-4 text-success/60" />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          )}

                          {step.notes && (
                            <div className="pt-2 border-t border-inherit/30">
                              <p className="text-[11px] text-text-muted mb-1 flex items-center gap-1">
                                <FileText className="w-2.5 h-2.5" /> 工作备注
                              </p>
                              <p className="text-xs text-text-secondary leading-relaxed">{step.notes}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-card p-5">
            <h3 className="section-title mb-4">
              <Clock className="w-4 h-4 text-info" strokeWidth={1.8} />
              保护记录时间线
            </h3>
            {!conservation || conservation.steps.length === 0 ? (
              <div className="py-8 text-center text-xs text-text-muted">
                暂无保护记录
              </div>
            ) : (
              <div className="relative pl-6">
                <div className="absolute left-[9px] top-0 bottom-0 w-px bg-gradient-to-b from-primary/60 via-primary/30 to-transparent" />
                {[...conservation.steps]
                  .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                  .map((step, idx) => {
                    const StepIcon = STEP_ICONS[step.type];
                    return (
                      <div key={step.id} className="relative pb-5 last:pb-0">
                        <div className={cn(
                          'absolute -left-6 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center',
                          idx === conservation.steps.length - 1 && !step.endTime
                            ? 'bg-primary border-primary-light animate-pulse-slow'
                            : step.endTime
                              ? 'bg-success border-success'
                              : 'bg-bg-primary border-primary/50'
                        )}>
                          <StepIcon className="w-2 h-2 text-white" strokeWidth={3} />
                        </div>
                        <div className="p-3 rounded-lg bg-bg-secondary/30 hover:bg-bg-secondary/50 transition-colors">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-semibold text-primary">
                              {conservationStepLabels[step.type]}
                            </span>
                            <span className="text-[11px] text-text-muted whitespace-nowrap">
                              {formatDate(step.startTime)}
                            </span>
                          </div>
                          <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2">
                            {step.notes || '无备注'}
                          </p>
                          <p className="text-[10px] text-text-muted mt-1 flex items-center gap-3">
                            <span className="flex items-center gap-0.5">
                              <User className="w-2.5 h-2.5" /> {step.operator}
                            </span>
                            {step.endTime && (
                              <span className="flex items-center gap-0.5 text-success">
                                <CheckCircle2 className="w-2.5 h-2.5" /> 于 {formatDate(step.endTime)} 完成
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {site && (
            <Link to={`/sites/${site.id}`} className="glass-card overflow-hidden block group">
              <div className="h-28 relative bg-gradient-to-br from-primary/25 via-primary/8 to-transparent overflow-hidden">
                {site.photoUrl ? (
                  <img src={site.photoUrl} alt={site.name} className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Anchor className="w-14 h-14 text-primary/30" strokeWidth={1} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn('badge border text-[10px]', siteTypeColors[site.type])}>
                      {siteTypeLabels[site.type]}
                    </span>
                  </div>
                  <p className="font-serif text-sm font-semibold text-text-primary group-hover:text-gradient-primary transition-all line-clamp-1">
                    {site.name}
                  </p>
                </div>
              </div>
              <div className="p-3 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-text-muted flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5" /> 水深范围
                  </span>
                  <span className="text-text-secondary">{site.depthRange.min} ~ {site.depthRange.max}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" /> 年代
                  </span>
                  <span className="text-warning">{site.era}</span>
                </div>
              </div>
            </Link>
          )}

          {mission && (
            <Link to={`/missions/${mission.id}`} className="glass-card p-4 block group hover:border-primary/30 transition-all">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] text-text-muted font-mono">{mission.code}</span>
                <Archive className="w-4 h-4 text-primary" />
              </div>
              <h4 className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors line-clamp-2 mb-2">
                {mission.title}
              </h4>
              <div className="space-y-1 text-[11px] text-text-muted">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" /> {formatDate(mission.timeIn)}
                  </span>
                  <span>{diveTypeLabels[mission.diveType]}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Gem className="w-2.5 h-2.5 text-warning" /> 本任务出水
                  </span>
                  <span className="text-warning font-semibold">
                    {useAppStore.getState().getArtifactsByMissionId(mission.id).length} 件
                  </span>
                </div>
              </div>
            </Link>
          )}

          {conservation && (
            <div className="glass-card p-4">
              <h3 className="section-title text-base mb-3">
                <Thermometer className="w-4 h-4 text-info" strokeWidth={1.8} />
                存放条件
              </h3>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-info/5 border border-info/15">
                  <p className="text-xs font-medium text-info mb-1">{storageTypeLabels[conservation.storageCondition.type]}</p>
                  {conservation.storageCondition.cabinetCode && (
                    <p className="text-[11px] text-text-muted mt-0.5 font-mono">
                      柜号：{conservation.storageCondition.cabinetCode}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-bg-secondary/40 text-center">
                    <Thermometer className="w-4 h-4 text-warning mx-auto mb-1" />
                    <p className="text-[10px] text-text-muted">温度</p>
                    <p className="text-sm font-semibold text-text-primary">{conservation.storageCondition.temperature}℃</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-bg-secondary/40 text-center">
                    <Droplet className="w-4 h-4 text-primary mx-auto mb-1" />
                    <p className="text-[10px] text-text-muted">湿度</p>
                    <p className="text-sm font-semibold text-text-primary">{conservation.storageCondition.humidity}%</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {conservation && (
            <div className="glass-card p-4">
              <h3 className="section-title text-base mb-3">
                <AlertCircle className={cn('w-4 h-4', stabilityColors[conservation.stabilityAssessment])} strokeWidth={1.8} />
                稳定性评估
              </h3>
              <div className={cn(
                'p-3 rounded-lg mb-3 border flex items-center gap-2.5',
                conservation.stabilityAssessment === 'stable' ? 'bg-success/10 border-success/25' :
                conservation.stabilityAssessment === 'needs_attention' ? 'bg-warning/10 border-warning/25' :
                'bg-danger/10 border-danger/25'
              )}>
                {conservation.stabilityAssessment === 'stable' ? (
                  <CheckCircle2 className="w-6 h-6 text-success shrink-0" />
                ) : (
                  <AlertCircle className={cn('w-6 h-6 shrink-0', stabilityColors[conservation.stabilityAssessment])} />
                )}
                <div>
                  <p className={cn('text-sm font-semibold', stabilityColors[conservation.stabilityAssessment])}>
                    {stabilityLabels[conservation.stabilityAssessment]}
                  </p>
                  <p className="text-[11px] text-text-muted leading-relaxed mt-0.5">
                    {conservation.stabilityAssessment === 'stable' && '文物状态稳定，按常规周期检查即可。'}
                    {conservation.stabilityAssessment === 'needs_attention' && '需关注，建议缩短检查周期，密切监测变化。'}
                    {conservation.stabilityAssessment === 'critical' && '情况危急，需立即采取干预保护措施。'}
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                  <span className="text-text-muted">检查周期</span>
                  <span className="text-text-secondary font-medium">每 {conservation.inspectionCycle} 天</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                  <span className="text-text-muted">上次检查</span>
                  <span className="text-text-secondary">
                    {conservation.lastInspection ? formatDate(conservation.lastInspection) : '--'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-text-muted">下次检查</span>
                  <span className="text-primary font-medium">{formatDate(conservation.nextInspection)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="glass-card p-4">
            <h3 className="section-title text-base mb-3">
              <User className="w-4 h-4 text-primary" strokeWidth={1.8} />
              相关人员
            </h3>
            <div className="space-y-2">
              {mission?.teamMembers.slice(0, 3).map(tm => (
                <div key={tm.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-bg-secondary/40 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/70 to-primary-dark flex items-center justify-center text-xs text-white font-bold shrink-0">
                    {getInitials(tm.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text-primary">{tm.name}</p>
                    <p className="text-[10px] text-text-muted">
                      {tm.role === 'lead' ? '领队潜水员' : tm.role === 'photographer' ? '水下摄影师' : tm.role === 'safety' ? '安全员' : tm.role === 'support' ? '支援人员' : '潜水员'}
                    </p>
                  </div>
                </div>
              ))}
              {conservation?.steps[0] && (
                <div className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-bg-secondary/40 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-info/70 to-info-dark flex items-center justify-center text-xs text-white font-bold shrink-0">
                    {getInitials(conservation.steps[0].operator)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text-primary">{conservation.steps[0].operator}</p>
                    <p className="text-[10px] text-text-muted">保护修复技师</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtifactDetail;
