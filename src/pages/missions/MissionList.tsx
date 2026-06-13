import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Anchor, ChevronDown, Search, Plus, Clock, Users, Waves,
  Calendar, Gem, Filter, X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  missionStatusLabels, missionStatusColors, diveTypeLabels,
  siteTypeLabels, siteTypeColors,
} from '../../utils/constants';
import { cn, formatDate, formatDateTime, calcDuration } from '../../utils/format';
import { Tabs } from '../../components/ui/Popover';
import { MissionStatus, DiveMission } from '../../types';

const MissionList = () => {
  const location = useLocation();
  const sites = useAppStore(s => s.sites);
  const missions = useAppStore(s => s.missions);
  const artifacts = useAppStore(s => s.artifacts);

  const initialSiteId = (location.state as any)?.siteId || '';

  const [tab, setTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [siteFilter, setSiteFilter] = useState<string>(initialSiteId);
  const [siteDropdownOpen, setSiteDropdownOpen] = useState(false);

  useEffect(() => {
    if (initialSiteId) {
      setSiteFilter(initialSiteId);
    }
  }, [initialSiteId]);

  const tabs = [
    { key: 'all', label: '全部任务', icon: <Clock className="w-3.5 h-3.5" /> },
    { key: 'planned', label: '计划中', icon: <Calendar className="w-3.5 h-3.5" /> },
    { key: 'ongoing', label: '进行中', icon: <Waves className="w-3.5 h-3.5" /> },
    { key: 'completed', label: '已完成', icon: <Gem className="w-3.5 h-3.5" /> },
  ];

  const filteredMissions = useMemo(() => {
    return missions.filter(m => {
      if (tab !== 'all' && m.status !== tab) return false;
      if (siteFilter && m.siteId !== siteFilter) return false;
      if (search) {
        const kw = search.toLowerCase();
        if (!m.title.toLowerCase().includes(kw) && !m.code.toLowerCase().includes(kw)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => new Date(b.timeIn).getTime() - new Date(a.timeIn).getTime());
  }, [missions, tab, siteFilter, search]);

  const getSite = (id: string) => sites.find(s => s.id === id);
  const getArtifactCount = (missionId: string) => artifacts.filter(a => a.missionId === missionId).length;

  const stats = useMemo(() => {
    return {
      all: missions.length,
      planned: missions.filter(m => m.status === 'planned').length,
      ongoing: missions.filter(m => m.status === 'ongoing').length,
      completed: missions.filter(m => m.status === 'completed').length,
    };
  }, [missions]);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">水下调查任务</h1>
          <p className="text-sm text-text-muted mt-1">
            共 {missions.length} 次潜水任务 · 当前筛选 {filteredMissions.length} 条
          </p>
        </div>
        <button className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          创建新任务
        </button>
      </div>

      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" strokeWidth={1.8} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索任务名称、编号..."
              className="input-base pl-10 h-9"
            />
          </div>

          <div className="flex items-center gap-1 text-xs text-text-muted mr-1">
            <Filter className="w-3.5 h-3.5" />
            筛选:
          </div>

          <div className="relative">
            <button
              onClick={() => setSiteDropdownOpen(!siteDropdownOpen)}
              className={cn(
                'flex items-center gap-2 px-3 h-9 rounded-lg text-sm font-medium transition-all',
                siteFilter
                  ? 'bg-primary/15 text-primary border border-primary/30'
                  : 'bg-bg-secondary/60 text-text-secondary border border-border hover:border-primary/40 hover:text-primary'
              )}
            >
              <Anchor className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span className="truncate max-w-[140px]">
                {siteFilter ? getSite(siteFilter)?.name : '全部遗址'}
              </span>
              {siteFilter && (
                <span
                  onClick={(e) => { e.stopPropagation(); setSiteFilter(''); }}
                  className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-primary/30"
                >
                  <X className="w-3 h-3" />
                </span>
              )}
              <ChevronDown className={cn('w-3 h-3 transition-transform', siteDropdownOpen && 'rotate-180')} />
            </button>
            {siteDropdownOpen && (
              <div className="absolute z-20 top-full left-0 mt-1 min-w-[280px] glass-card p-1.5 shadow-glow max-h-80 overflow-y-auto">
                <button
                  onClick={() => { setSiteFilter(''); setSiteDropdownOpen(false); }}
                  className={cn(
                    'w-full px-3 py-2 text-left text-xs rounded transition-all',
                    !siteFilter ? 'bg-primary/15 text-primary' : 'hover:bg-primary/10 text-text-secondary'
                  )}
                >
                  全部遗址
                </button>
                {sites.map(site => (
                  <button
                    key={site.id}
                    onClick={() => { setSiteFilter(site.id); setSiteDropdownOpen(false); }}
                    className={cn(
                      'w-full px-3 py-2 text-left text-xs rounded transition-all flex items-start gap-2',
                      siteFilter === site.id ? 'bg-primary/15 text-primary' : 'hover:bg-primary/10 text-text-secondary'
                    )}
                  >
                    <span className={cn('badge border text-[10px] shrink-0 mt-0.5', siteTypeColors[site.type])}>
                      {siteTypeLabels[site.type]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">{site.name}</p>
                      <p className="text-[11px] text-text-muted font-mono">{site.code}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Tabs
        activeKey={tab}
        onChange={setTab}
        tabs={[
          { key: 'all', label: `全部任务 (${stats.all})`, icon: <Clock className="w-3.5 h-3.5" /> },
          { key: 'planned', label: `计划中 (${stats.planned})`, icon: <Calendar className="w-3.5 h-3.5" /> },
          { key: 'ongoing', label: `进行中 (${stats.ongoing})`, icon: <Waves className="w-3.5 h-3.5" /> },
          { key: 'completed', label: `已完成 (${stats.completed})`, icon: <Gem className="w-3.5 h-3.5" /> },
        ]}
        className="!p-0 !bg-transparent !border-0"
      />

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">任务编号</th>
                <th className="table-header">任务名称</th>
                <th className="table-header">所属遗址</th>
                <th className="table-header">潜水方式</th>
                <th className="table-header">日期时间</th>
                <th className="table-header">时长 / 深度</th>
                <th className="table-header">队员</th>
                <th className="table-header">文物数</th>
                <th className="table-header">状态</th>
              </tr>
            </thead>
            <tbody>
              {filteredMissions.map((m: DiveMission) => {
                const site = getSite(m.siteId);
                const count = getArtifactCount(m.id);
                return (
                  <tr key={m.id} className="table-row group">
                    <td className="table-cell">
                      <Link to={`/missions/${m.id}`} className="text-sm font-mono text-primary hover:underline whitespace-nowrap">
                        {m.code}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <Link to={`/missions/${m.id}`} className="block max-w-xs">
                        <p className="text-sm text-text-primary group-hover:text-primary transition-colors truncate font-medium">
                          {m.title}
                        </p>
                      </Link>
                    </td>
                    <td className="table-cell">
                      <Link to={`/sites/${m.siteId}`} className="text-sm text-text-secondary hover:text-primary flex items-center gap-1.5 max-w-[180px]">
                        <Anchor className="w-3 h-3 text-text-muted shrink-0" />
                        <span className="truncate">{site?.name || '--'}</span>
                      </Link>
                    </td>
                    <td className="table-cell">
                      <span className="text-xs text-text-secondary whitespace-nowrap">
                        {diveTypeLabels[m.diveType]}
                      </span>
                    </td>
                    <td className="table-cell text-sm text-text-secondary whitespace-nowrap">
                      {formatDateTime(m.timeIn)}
                    </td>
                    <td className="table-cell text-sm text-text-secondary whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-text-muted" />
                          {calcDuration(m.timeIn, m.timeOut)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Waves className="w-3 h-3 text-text-muted" />
                          {m.maxDepth}m
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {m.teamMembers.slice(0, 4).map(tm => (
                            <div
                              key={tm.id}
                              className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/70 to-primary-dark border-2 border-bg-primary flex items-center justify-center text-[10px] text-white font-semibold shrink-0"
                              title={`${tm.name} - ${tm.role === 'lead' ? '领队' : tm.role === 'photographer' ? '摄影师' : tm.role === 'safety' ? '安全员' : tm.role === 'support' ? '支援' : '潜水员'}`}
                            >
                              {tm.name[0]}
                            </div>
                          ))}
                          {m.teamMembers.length > 4 && (
                            <div className="w-7 h-7 rounded-full bg-bg-secondary border-2 border-bg-primary flex items-center justify-center text-[10px] text-text-muted font-semibold shrink-0">
                              +{m.teamMembers.length - 4}
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-text-muted whitespace-nowrap">
                          {m.teamMembers.length}人
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={cn(
                        'inline-flex items-center gap-1 font-semibold text-sm',
                        count > 0 ? 'text-warning' : 'text-text-muted'
                      )}>
                        <Gem className="w-3.5 h-3.5" />
                        {count}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={cn('badge border', missionStatusColors[m.status])}>
                        {missionStatusLabels[m.status]}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredMissions.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-16 text-center">
                    <Clock className="w-12 h-12 text-text-muted/30 mx-auto mb-3" strokeWidth={1} />
                    <p className="text-sm text-text-muted">暂无符合条件的调查任务</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MissionList;
