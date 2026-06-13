import { useState, useMemo, useEffect } from 'react';
import {
  FileText, BookOpen, Download, Eye, ChevronDown, ChevronUp,
  Calendar, User, MapPin, Anchor, Layers, Image as ImageIcon,
  Grid3X3, Boxes, Gem, Clock, Waves, ChevronLeft, ChevronRight,
  X, ZoomIn, Share2, FileSearch, BookMarked, TrendingUp,
  Map as MapLucide, Camera, Box, Filter, FlaskConical, AlertTriangle
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  siteTypeLabels, siteTypeColors, mapTypeLabels,
  missionStatusLabels, missionStatusColors, artifactStatusLabels,
  artifactStatusColors
} from '../utils/constants';
import {
  cn, formatDate, formatDateTime, formatNumber, truncateText
} from '../utils/format';
import { Tabs, DataField, Modal } from '../components/ui/Popover';
import {
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, Cell
} from 'recharts';
import type { MapType, Report, SurveyMap } from '../types';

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

const MAP_COLORS: Record<MapType, string> = {
  multibeam: '#00b8d4',
  sidescan: '#4ecdc4',
  mosaic: '#ffd93d',
  '3d_model': '#a78bfa'
};

const MAP_ICONS: Record<MapType, any> = {
  multibeam: MapLucide,
  sidescan: Waves,
  mosaic: Layers,
  '3d_model': Box
};

const PIE_COLORS = ['#00b8d4', '#4ecdc4', '#ffd93d', '#a78bfa', '#ff6b6b', '#64b5f6'];

const ReportCenter = () => {
  const reports = useAppStore(s => s.reports);
  const sites = useAppStore(s => s.sites);
  const artifacts = useAppStore(s => s.artifacts);
  const missions = useAppStore(s => s.missions);
  const getReportsBySiteId = useAppStore(s => s.getReportsBySiteId);
  const getArtifactsByMissionId = useAppStore(s => s.getArtifactsByMissionId);

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'survey' | 'annual'>('survey');
  const [filterSite, setFilterSite] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{ report: Report; mapIndex: number } | null>(null);
  const [annualDetail, setAnnualDetail] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const years = useMemo(() => {
    const set = new Set<string>();
    reports.forEach(r => set.add(r.date.slice(0, 4)));
    return Array.from(set).sort().reverse();
  }, [reports]);

  const surveyReports = useMemo(() => {
    return reports
      .filter(r => r.type === 'survey')
      .filter(r => filterSite === 'all' || r.siteId === filterSite)
      .filter(r => filterYear === 'all' || r.date.startsWith(filterYear))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [reports, filterSite, filterYear]);

  const annualReports = useMemo(() => {
    const list = reports.filter(r => r.type === 'annual');
    const grouped: Record<string, Record<string, Report[]>> = {};
    list.forEach(r => {
      if (!grouped[r.siteId]) grouped[r.siteId] = {};
      const year = r.date.slice(0, 4);
      if (!grouped[r.siteId][year]) grouped[r.siteId][year] = [];
      grouped[r.siteId][year].push(r);
    });
    return grouped;
  }, [reports]);

  const annualStats = useMemo(() => {
    const stats: Record<string, {
      siteId: string;
      siteName: string;
      sitePhoto?: string;
      siteType: string;
      year: string;
      reportId: string;
      title: string;
      author: string;
      missionCount: number;
      diveHours: number;
      artifactCount: number;
      conservedCount: number;
      threatCount: number;
    }> = {};

    reports.filter(r => r.type === 'annual').forEach(r => {
      const site = sites.find(s => s.id === r.siteId);
      const year = r.date.slice(0, 4);
      const key = `${r.siteId}-${year}`;
      const yearMissions = missions.filter(m => m.siteId === r.siteId && m.createdAt.startsWith(year));
      const yearArtifacts = artifacts.filter(a => a.siteId === r.siteId && a.extractedDate.startsWith(year));
      const diveHours = yearMissions.reduce((sum, m) => {
        try {
          const start = new Date(m.timeIn).getTime();
          const end = new Date(m.timeOut).getTime();
          return sum + Math.max(0, (end - start) / 3600000);
        } catch { return sum; }
      }, 0);

      stats[key] = {
        siteId: r.siteId,
        siteName: site?.name || '',
        sitePhoto: site?.photoUrl,
        siteType: site?.type || 'other',
        year,
        reportId: r.id,
        title: r.title,
        author: r.author,
        missionCount: yearMissions.length,
        diveHours: +diveHours.toFixed(1),
        artifactCount: yearArtifacts.length,
        conservedCount: yearArtifacts.filter(a => a.status === 'conserved' || a.status === 'stored').length,
        threatCount: 0
      };
    });
    return Object.values(stats).sort((a, b) => `${b.siteId}-${b.year}`.localeCompare(`${a.siteId}-${a.year}`));
  }, [reports, sites, missions, artifacts]);

  const renderSurveyMapPreview = (maps: SurveyMap[]) => {
    const displayMaps = maps.slice(0, 4);
    return (
      <div className="grid grid-cols-4 gap-2">
        {displayMaps.map((map, idx) => {
          const Icon = MAP_ICONS[map.type];
          const color = MAP_COLORS[map.type];
          return (
            <div
              key={idx}
              className="aspect-video rounded-lg overflow-hidden border border-border/60 relative group cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                const report = reports.find(r => r.surveyMaps.includes(map));
                if (report) setPreviewModal({ report, mapIndex: maps.indexOf(map) });
              }}
            >
              {map.previewUrl ? (
                <img src={map.previewUrl} alt={map.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-bg-secondary/60">
                  <Icon className="w-6 h-6" style={{ color }} />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-1 left-1 right-1">
                  <div className="flex items-center gap-1">
                    <span
                      className="tag text-[9px]"
                      style={{ background: `${color}25`, color }}
                    >
                      {mapTypeLabels[map.type]}
                    </span>
                  </div>
                </div>
              </div>
              <span
                className="absolute top-1 left-1 tag text-[9px] px-1 py-0"
                style={{ background: `${color}30`, color }}
              >
                {mapTypeLabels[map.type]}
              </span>
            </div>
          );
        })}
        {maps.length > 4 && (
          <div className="aspect-video rounded-lg border border-dashed border-border/40 flex flex-col items-center justify-center bg-bg-secondary/30 cursor-pointer hover:border-primary/40 transition-colors">
            <span className="text-lg font-bold text-text-muted">+{maps.length - 4}</span>
            <span className="text-[10px] text-text-muted mt-0.5">更多</span>
          </div>
        )}
      </div>
    );
  };

  const renderAllMapsGrid = (maps: SurveyMap[]) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {maps.map((map, idx) => {
        const Icon = MAP_ICONS[map.type];
        const color = MAP_COLORS[map.type];
        return (
          <div
            key={idx}
            className="glass-card p-3 hover:border-primary/40 transition-all cursor-pointer group"
            onClick={() => {
              const report = reports.find(r => r.surveyMaps.includes(map));
              if (report) setPreviewModal({ report, mapIndex: idx });
            }}
          >
            <div className="aspect-video rounded-lg overflow-hidden border border-border/40 mb-2">
              {map.previewUrl ? (
                <img src={map.previewUrl} alt={map.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-bg-secondary/60">
                  <Icon className="w-8 h-8" style={{ color }} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <span
                className="tag text-[10px] px-1.5 py-0"
                style={{ background: `${color}25`, color }}
              >
                {mapTypeLabels[map.type]}
              </span>
              <span className="text-[10px] text-text-muted ml-auto">{map.fileSize}</span>
            </div>
            <div className="text-xs text-text-primary truncate mb-2" title={map.name}>
              {map.name}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const report = reports.find(r => r.surveyMaps.includes(map));
                  if (report) setPreviewModal({ report, mapIndex: maps.indexOf(map) });
                }}
                className="flex-1 btn-ghost text-[10px] px-2 py-1"
              >
                <ZoomIn className="w-3 h-3 mr-1" /> 预览
              </button>
              <button
                onClick={(e) => e.stopPropagation()}
                className="flex-1 btn-ghost text-[10px] px-2 py-1"
              >
                <Download className="w-3 h-3 mr-1" /> 下载
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className={cn('space-y-6 transition-all duration-500', mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')}>
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">调查报告与考古年鉴</h1>
          <p className="text-sm text-text-muted mt-1">
            全流域考古档案库 · {reports.length} 份报告 · {reports.filter(r => r.type === 'annual').length} 份年鉴
          </p>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={(k) => { setActiveTab(k as any); setExpandedReport(null); }}
        tabs={[
          { key: 'survey', label: '单次调查报告', icon: <FileSearch className="w-4 h-4" /> },
          { key: 'annual', label: '年度考古年鉴', icon: <BookMarked className="w-4 h-4" /> }
        ]}
      />

      {activeTab === 'survey' && (
        <>
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-4 h-4 text-text-muted" />
            <select
              value={filterSite}
              onChange={e => setFilterSite(e.target.value)}
              className="input-base text-sm w-52 py-2"
            >
              <option value="all">全部遗址</option>
              {sites.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="input-base text-sm w-32 py-2"
            >
              <option value="all">全部年份</option>
              {years.map(y => (
                <option key={y} value={y}>{y}年</option>
              ))}
            </select>
            <span className="ml-auto text-xs text-text-muted">
              共 {surveyReports.length} 份报告
            </span>
          </div>

          <div className="space-y-4">
            {surveyReports.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <FileText className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <p className="text-sm text-text-muted">暂无符合条件的调查报告</p>
              </div>
            ) : (
              surveyReports.map(report => {
                const site = sites.find(s => s.id === report.siteId);
                const mission = report.missionId ? missions.find(m => m.id === report.missionId) : null;
                const reportArtifacts = report.missionId ? getArtifactsByMissionId(report.missionId) : [];
                const isExpanded = expandedReport === report.id;
                return (
                  <div
                    key={report.id}
                    className="glass-card overflow-hidden"
                  >
                    <div
                      className="p-5 cursor-pointer hover:bg-primary/5 transition-colors"
                      onClick={() => setExpandedReport(isExpanded ? null : report.id)}
                    >
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className={cn('badge text-[10px]', site ? siteTypeColors[site.type] : '')}>
                              {site ? siteTypeLabels[site.type] : '遗址'}
                            </span>
                            <span className="tag bg-primary/15 text-primary text-[10px]">
                              <FileText className="w-2.5 h-2.5 mr-1" />
                              调查报告
                            </span>
                            {mission && (
                              <span className={cn('tag text-[10px]', missionStatusColors[mission.status])}>
                                {missionStatusLabels[mission.status]}
                              </span>
                            )}
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-text-primary mb-1 group-hover:text-primary transition-colors">
                            {report.title}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-text-muted flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {site?.name}
                            </span>
                            {mission && (
                              <span className="flex items-center gap-1">
                                <Anchor className="w-3 h-3" /> {mission.title}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" /> {report.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {formatDate(report.date)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="btn-secondary text-xs px-3 py-1.5"
                          >
                            <Download className="w-3.5 h-3.5" /> 下载PDF
                          </button>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="btn-secondary text-xs px-3 py-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" /> 预览
                          </button>
                          <div className="w-8 h-8 rounded-lg bg-bg-secondary/60 flex items-center justify-center transition-transform" style={{ transform: isExpanded ? 'rotate(180deg)' : '' }}>
                            <ChevronDown className="w-4 h-4 text-text-muted" />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-1 space-y-3">
                          <div>
                            <div className="data-label mb-1.5">文物清单摘要</div>
                            <div className="flex flex-wrap gap-1.5">
                              {reportArtifacts.slice(0, 6).map(a => (
                                <span
                                  key={a.id}
                                  className={cn('tag text-[10px]', artifactStatusColors[a.status])}
                                  title={a.code}
                                >
                                  <Gem className="w-2.5 h-2.5 mr-1" />
                                  {a.code}
                                </span>
                              ))}
                              {report.artifactList.length > 6 && (
                                <span className="tag bg-bg-secondary/80 text-text-muted text-[10px]">
                                  +{report.artifactList.length - 6} 件
                                </span>
                              )}
                              {reportArtifacts.length === 0 && (
                                <span className="text-xs text-text-muted">共 {report.artifactList.length} 件</span>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40">
                            <DataField label="文物数" value={report.artifactList.length} />
                            <DataField label="测绘图" value={report.surveyMaps.length} />
                            <DataField label="附件" value={report.surveyMaps.length + 1} />
                          </div>
                        </div>
                        <div className="lg:col-span-2">
                          <div className="data-label mb-2">测绘成果预览</div>
                          {report.surveyMaps.length > 0 ? (
                            renderSurveyMapPreview(report.surveyMaps)
                          ) : (
                            <div className="aspect-video rounded-lg border border-dashed border-border/40 flex items-center justify-center bg-bg-secondary/20">
                              <div className="text-center">
                                <Layers className="w-8 h-8 text-text-muted mx-auto mb-1" />
                                <p className="text-xs text-text-muted">暂无常测成果</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border/40 p-5 bg-bg-secondary/20 space-y-5">
                        <div>
                          <div className="section-title text-sm mb-3">
                            <FileText className="w-4 h-4 text-primary" />
                            报告摘要
                          </div>
                          <p className="text-sm text-text-primary leading-relaxed whitespace-pre-line">
                            {report.summary}
                          </p>
                        </div>

                        <div>
                          <div className="section-title text-sm mb-3">
                            <Gem className="w-4 h-4 text-primary" />
                            文物清单（{report.artifactList.length}件）
                          </div>
                          <div className="overflow-x-auto rounded-lg border border-border/40">
                            <table className="w-full">
                              <thead>
                                <tr>
                                  <th className="table-header">编号</th>
                                  <th className="table-header">名称/材质</th>
                                  <th className="table-header">时代</th>
                                  <th className="table-header">状态</th>
                                  <th className="table-header">出土位置</th>
                                  <th className="table-header">提取日期</th>
                                </tr>
                              </thead>
                              <tbody>
                                {reportArtifacts.length > 0 ? (
                                  reportArtifacts.map(a => (
                                    <tr key={a.id} className="table-row">
                                      <td className="table-cell text-xs font-mono text-primary">{a.code}</td>
                                      <td className="table-cell text-xs">{a.name || a.material}</td>
                                      <td className="table-cell text-xs">{a.initialEra}</td>
                                      <td className="table-cell">
                                        <span className={cn('tag text-[10px]', artifactStatusColors[a.status])}>
                                          {artifactStatusLabels[a.status]}
                                        </span>
                                      </td>
                                      <td className="table-cell text-xs">探方 {a.gridCode}</td>
                                      <td className="table-cell text-xs">{formatDate(a.extractedDate)}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan={6} className="table-cell text-center text-xs text-text-muted py-4">
                                      文物列表详情请查看完整报告PDF
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div>
                          <div className="section-title text-sm mb-3">
                            <Layers className="w-4 h-4 text-primary" />
                            测绘成果文件（{report.surveyMaps.length}份）
                          </div>
                          {report.surveyMaps.length > 0 ? (
                            renderAllMapsGrid(report.surveyMaps)
                          ) : (
                            <div className="text-center text-xs text-text-muted py-8">
                              暂无测绘成果
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-border/40 flex items-center justify-between flex-wrap gap-3">
                          <div className="text-xs text-text-muted">
                            报告文件大小：约 {(report.surveyMaps.length * 15 + 2).toFixed(0)} MB
                          </div>
                          <div className="flex items-center gap-2">
                            <button className="btn-secondary text-xs">
                              <Share2 className="w-3.5 h-3.5" /> 分享链接
                            </button>
                            <button className="btn-primary text-xs">
                              <Download className="w-3.5 h-3.5" /> 下载完整报告
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {activeTab === 'annual' && (
        <div className="space-y-5">
          {annualStats.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <BookOpen className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <p className="text-sm text-text-muted">暂无考古年鉴数据</p>
            </div>
          ) : (
            annualStats.map(stat => {
              const site = sites.find(s => s.id === stat.siteId);
              const report = reports.find(r => r.id === stat.reportId);
              return (
                <div
                  key={`${stat.siteId}-${stat.year}`}
                  className="glass-card overflow-hidden hover:border-primary/40 transition-all group"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-5">
                    <div className="lg:col-span-2 relative aspect-[16/10] lg:aspect-auto overflow-hidden">
                      {stat.sitePhoto ? (
                        <img
                          src={stat.sitePhoto}
                          alt={stat.siteName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-bg-secondary">
                          <Anchor className="w-16 h-16 text-primary/50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-bg-card/95 lg:to-bg-card" />
                      <div className="absolute bottom-4 left-4 right-4 lg:right-auto">
                        <span className={cn('badge text-[10px] mb-2', site ? siteTypeColors[site.type] : '')}>
                          {site ? siteTypeLabels[site.type] : ''}
                        </span>
                        <h3 className="font-serif text-2xl lg:text-3xl font-bold text-white drop-shadow-lg leading-tight">
                          {stat.siteName}
                        </h3>
                        <div className="text-5xl lg:text-6xl font-serif font-bold text-gradient-primary mt-1">
                          {stat.year}
                        </div>
                        <div className="text-xs text-white/80 mt-1">{stat.title}</div>
                      </div>
                    </div>

                    <div className="lg:col-span-3 p-5 flex flex-col">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="tag bg-warning/20 text-warning text-[10px]">
                              <BookMarked className="w-2.5 h-2.5 mr-1" />
                              考古年鉴
                            </span>
                            <span className="text-xs text-text-muted">
                              <User className="w-3 h-3 inline mr-1" />
                              主编：{stat.author}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setAnnualDetail(stat.reportId)}
                            className="btn-secondary text-xs px-3 py-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" /> 在线预览
                          </button>
                          <button className="btn-primary text-xs px-3 py-1.5">
                            <Download className="w-3.5 h-3.5" /> PDF下载
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
                        <div className="p-3 rounded-lg bg-primary/8 border border-primary/20">
                          <div className="flex items-center gap-1 text-[10px] text-primary mb-1">
                            <Waves className="w-3 h-3" /> 任务次数
                          </div>
                          <div className="text-2xl font-bold font-serif text-primary">{stat.missionCount}</div>
                          <div className="text-[10px] text-text-muted">次潜水任务</div>
                        </div>
                        <div className="p-3 rounded-lg bg-success/8 border border-success/20">
                          <div className="flex items-center gap-1 text-[10px] text-success mb-1">
                            <Clock className="w-3 h-3" /> 水下工时
                          </div>
                          <div className="text-2xl font-bold font-serif text-success">{stat.diveHours}</div>
                          <div className="text-[10px] text-text-muted">小时</div>
                        </div>
                        <div className="p-3 rounded-lg bg-warning/8 border border-warning/20">
                          <div className="flex items-center gap-1 text-[10px] text-warning mb-1">
                            <Gem className="w-3 h-3" /> 出水量
                          </div>
                          <div className="text-2xl font-bold font-serif text-warning">{stat.artifactCount}</div>
                          <div className="text-[10px] text-text-muted">件/套</div>
                        </div>
                        <div className="p-3 rounded-lg bg-info/8 border border-info/20">
                          <div className="flex items-center gap-1 text-[10px] text-info mb-1">
                            <FlaskConical className="w-3 h-3" /> 保护量
                          </div>
                          <div className="text-2xl font-bold font-serif text-info">{stat.conservedCount}</div>
                          <div className="text-[10px] text-text-muted">件已完成</div>
                        </div>
                        <div className="p-3 rounded-lg bg-danger/8 border border-danger/20">
                          <div className="flex items-center gap-1 text-[10px] text-danger mb-1">
                            <AlertTriangle className="w-3 h-3" /> 威胁记录
                          </div>
                          <div className="text-2xl font-bold font-serif text-danger">{stat.threatCount}</div>
                          <div className="text-[10px] text-text-muted">起事件</div>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="section-title text-sm mb-2">
                          <TrendingUp className="w-4 h-4 text-primary" />
                          年度任务分布
                        </div>
                        <div className="h-20">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={[
                                { name: 'Q1', value: Math.ceil(stat.missionCount * 0.2) },
                                { name: 'Q2', value: Math.ceil(stat.missionCount * 0.35) },
                                { name: 'Q3', value: Math.ceil(stat.missionCount * 0.3) },
                                { name: 'Q4', value: Math.ceil(stat.missionCount * 0.15) }
                              ]}
                              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,184,212,0.1)" vertical={false} />
                              <XAxis dataKey="name" stroke="#5c8ab5" fontSize={10} tickLine={false} />
                              <YAxis stroke="#5c8ab5" fontSize={10} tickLine={false} axisLine={false} width={20} />
                              <Tooltip {...deepSeaTooltipStyle} />
                              <Bar dataKey="value" name="任务数" radius={[3, 3, 0, 0]} fill="#00b8d4" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {report && report.summary && (
                        <div className="mt-4 pt-4 border-t border-border/40">
                          <div className="text-[11px] text-text-muted uppercase tracking-wider mb-1.5">年度摘要</div>
                          <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                            {truncateText(report.summary, 200)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <Modal
        open={!!previewModal}
        onClose={() => setPreviewModal(null)}
        size="xl"
        title={previewModal ? previewModal.report.surveyMaps[previewModal.mapIndex]?.name : '测绘成果预览'}
      >
        {previewModal && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="badge"
                  style={{
                    background: `${MAP_COLORS[previewModal.report.surveyMaps[previewModal.mapIndex]?.type || 'multibeam']}20`,
                    color: MAP_COLORS[previewModal.report.surveyMaps[previewModal.mapIndex]?.type || 'multibeam'],
                    borderColor: `${MAP_COLORS[previewModal.report.surveyMaps[previewModal.mapIndex]?.type || 'multibeam']}30`
                  }}
                >
                  {mapTypeLabels[previewModal.report.surveyMaps[previewModal.mapIndex]?.type || 'multibeam']}
                </span>
                <span className="text-xs text-text-muted">
                  {previewModal.report.surveyMaps[previewModal.mapIndex]?.fileSize}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (previewModal.mapIndex > 0) {
                      setPreviewModal({ ...previewModal, mapIndex: previewModal.mapIndex - 1 });
                    }
                  }}
                  disabled={previewModal.mapIndex === 0}
                  className="btn-ghost disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-text-muted">
                  {previewModal.mapIndex + 1} / {previewModal.report.surveyMaps.length}
                </span>
                <button
                  onClick={() => {
                    if (previewModal.mapIndex < previewModal.report.surveyMaps.length - 1) {
                      setPreviewModal({ ...previewModal, mapIndex: previewModal.mapIndex + 1 });
                    }
                  }}
                  disabled={previewModal.mapIndex === previewModal.report.surveyMaps.length - 1}
                  className="btn-ghost disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="aspect-video rounded-xl overflow-hidden border border-border/40 bg-bg-secondary/60">
              {previewModal.report.surveyMaps[previewModal.mapIndex]?.previewUrl ? (
                <img
                  src={previewModal.report.surveyMaps[previewModal.mapIndex].previewUrl}
                  alt={previewModal.report.surveyMaps[previewModal.mapIndex].name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-16 h-16 text-text-muted" />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-text-muted">
                所属报告：{previewModal.report.title}
              </div>
              <div className="flex items-center gap-2">
                <button className="btn-secondary text-xs">
                  <ZoomIn className="w-3.5 h-3.5" /> 放大查看
                </button>
                <button className="btn-primary text-xs">
                  <Download className="w-3.5 h-3.5" /> 下载原图
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-border/40">
              <div className="section-title text-sm mb-3">本报告所有测绘成果</div>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {previewModal.report.surveyMaps.map((m, idx) => {
                  const Icon = MAP_ICONS[m.type];
                  const color = MAP_COLORS[m.type];
                  const isActive = idx === previewModal.mapIndex;
                  return (
                    <div
                      key={idx}
                      onClick={() => setPreviewModal({ ...previewModal, mapIndex: idx })}
                      className={cn(
                        'aspect-square rounded-lg overflow-hidden border cursor-pointer transition-all',
                        isActive
                          ? 'border-primary shadow-glow'
                          : 'border-border/40 hover:border-primary/50'
                      )}
                    >
                      <div className="w-full h-full relative">
                        {m.previewUrl ? (
                          <img src={m.previewUrl} alt={m.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-bg-secondary/60">
                            <Icon className="w-5 h-5" style={{ color }} />
                          </div>
                        )}
                        <span
                          className="absolute top-0.5 left-0.5 tag text-[8px] px-1 py-0"
                          style={{ background: `${color}35`, color }}
                        >
                          {mapTypeLabels[m.type].slice(0, 2)}
                        </span>
                        {isActive && (
                          <div className="absolute inset-0 bg-primary/15 flex items-center justify-center">
                            <Eye className="w-4 h-4 text-primary" />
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

      <Modal
        open={!!annualDetail}
        onClose={() => setAnnualDetail(null)}
        size="xl"
        title="考古年鉴在线预览"
      >
        {annualDetail && (() => {
          const report = reports.find(r => r.id === annualDetail);
          const stat = annualStats.find(s => s.reportId === annualDetail);
          if (!report) return null;
          return (
            <div className="space-y-5">
              <div className="flex items-start gap-4 pb-4 border-b border-border/40">
                {stat?.sitePhoto && (
                  <img src={stat.sitePhoto} alt="" className="w-24 h-24 rounded-lg object-cover border border-border shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-xl font-bold text-text-primary">{report.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-text-muted flex-wrap">
                    <span><MapPin className="w-3 h-3 inline mr-1" />{stat?.siteName}</span>
                    <span><Calendar className="w-3 h-3 inline mr-1" />{formatDate(report.date)}</span>
                    <span><User className="w-3 h-3 inline mr-1" />{report.author}</span>
                  </div>
                </div>
              </div>

              {stat && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <DataField label="潜水任务" value={`${stat.missionCount} 次`} />
                  <DataField label="水下工时" value={`${stat.diveHours} h`} />
                  <DataField label="出水文物" value={`${stat.artifactCount} 件`} />
                  <DataField label="保护完成" value={`${stat.conservedCount} 件`} />
                  <DataField label="威胁事件" value={`${stat.threatCount} 起`} />
                </div>
              )}

              <div>
                <div className="section-title text-sm mb-2">年度工作总结</div>
                <div className="p-4 rounded-lg bg-bg-secondary/40 border border-border/40 max-h-[300px] overflow-y-auto">
                  <p className="text-sm text-text-primary leading-relaxed whitespace-pre-line">
                    {report.summary}
                  </p>
                </div>
              </div>

              {report.surveyMaps.length > 0 && (
                <div>
                  <div className="section-title text-sm mb-3">附图清单</div>
                  {renderAllMapsGrid(report.surveyMaps)}
                </div>
              )}

              <div className="pt-4 border-t border-border/40 flex items-center justify-end gap-2">
                <button
                  onClick={() => setAnnualDetail(null)}
                  className="btn-secondary text-sm"
                >
                  关闭
                </button>
                <button className="btn-primary text-sm">
                  <Download className="w-4 h-4" /> 下载PDF年鉴
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};

export default ReportCenter;
