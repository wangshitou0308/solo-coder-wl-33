import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor, Search, Filter, Plus, MapPin, Waves, Calendar,
  ChevronDown, X, Grid3X3, Gem,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  siteTypeLabels, siteTypeColors, protectionLevelLabels, protectionLevelColors,
  siteStatusLabels, siteStatusColors,
} from '../../utils/constants';
import { formatCoordinate, formatDepth, formatDate, cn } from '../../utils/format';
import { Site, SiteType, ProtectionLevel, SiteStatus } from '../../types';

const FilterDropdown = ({
  label, value, options, onChange, icon: Icon,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
  icon?: any;
}) => {
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value)?.label || label;
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-2 px-3 h-9 rounded-lg text-sm font-medium transition-all',
          value
            ? 'bg-primary/15 text-primary border border-primary/30'
            : 'bg-bg-secondary/60 text-text-secondary border border-border hover:border-primary/40 hover:text-primary'
        )}
      >
        {Icon && <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />}
        <span className="truncate max-w-[100px]">{current}</span>
        {value && (
          <span
            onClick={(e) => { e.stopPropagation(); onChange(''); }}
            className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-primary/30"
          >
            <X className="w-3 h-3" />
          </span>
        )}
        <ChevronDown className={cn('w-3 h-3 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute z-20 top-full left-0 mt-1 min-w-[180px] glass-card p-1.5 shadow-glow">
          <button
            onClick={() => { onChange(''); setOpen(false); }}
            className="w-full px-3 py-1.5 text-left text-xs rounded hover:bg-primary/10 text-text-muted"
          >
            全部{label}
          </button>
          {options.map(o => (
            <button
              key={o.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              className={cn(
                'w-full px-3 py-1.5 text-left text-xs rounded',
                value === o.value ? 'bg-primary/15 text-primary' : 'hover:bg-primary/10 text-text-secondary'
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const SiteCard = ({ site }: { site: Site }) => {
  const gridsAll = useAppStore(s => s.grids);
  const missionsAll = useAppStore(s => s.missions);
  const artifactsAll = useAppStore(s => s.artifacts);

  const grids = useMemo(() => gridsAll.filter(g => g.siteId === site.id), [gridsAll, site.id]);
  const missions = useMemo(() => missionsAll
    .filter(m => m.siteId === site.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [missionsAll, site.id]);
  const artifacts = useMemo(() => artifactsAll.filter(a => a.siteId === site.id),
    [artifactsAll, site.id]);

  const inProgressGrids = grids.filter(g => g.status === 'in_progress').length;
  const totalArtifacts = artifacts.length;

  return (
    <Link
      to={`/sites/${site.id}`}
      className="glass-card-hover group overflow-hidden flex flex-col"
    >
      {/* 顶部封面图 */}
      <div className="relative h-40 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent overflow-hidden">
        {site.photoUrl ? (
          <img
            src={site.photoUrl}
            alt={site.name}
            className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Anchor className="w-16 h-16 text-primary/30" strokeWidth={1} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />
        
        {/* 悬浮标签 */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className={cn('badge border shadow-sm', siteTypeColors[site.type])}>
            {siteTypeLabels[site.type]}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={cn('badge border shadow-sm', protectionLevelColors[site.protectionLevel])}>
            {protectionLevelLabels[site.protectionLevel]}
          </span>
        </div>

        {/* 底部名称 */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-serif text-lg font-semibold text-text-primary leading-tight group-hover:text-gradient-primary transition-colors">
                {site.name}
              </p>
              <p className="text-xs text-text-muted mt-1 font-mono">{site.code}</p>
            </div>
            <span className={cn('badge border shrink-0', siteStatusColors[site.status])}>
              {siteStatusLabels[site.status]}
            </span>
          </div>
        </div>
      </div>

      {/* 内容信息 */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted">坐标位置</p>
              <p className="text-xs text-text-secondary font-mono truncate">
                {formatCoordinate(site.coordinate.latitude, site.coordinate.longitude)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Waves className="w-3.5 h-3.5 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div>
              <p className="text-[10px] text-text-muted">水深范围</p>
              <p className="text-xs text-text-secondary">{formatDepth(site.depthRange.min, site.depthRange.max)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="w-3.5 h-3.5 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div>
              <p className="text-[10px] text-text-muted">所属年代</p>
              <p className="text-xs text-text-secondary">{site.era}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="w-3.5 h-3.5 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div>
              <p className="text-[10px] text-text-muted">发现时间</p>
              <p className="text-xs text-text-secondary">{formatDate(site.discoveryDate)}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-text-muted line-clamp-2 leading-relaxed flex-1">
          {site.description}
        </p>

        {/* 底部统计 */}
        <div className="pt-3 border-t border-border/40 grid grid-cols-3 gap-2">
          <div className="text-center p-2 rounded-lg bg-bg-secondary/40">
            <div className="flex items-center justify-center gap-1 text-primary mb-0.5">
              <Grid3X3 className="w-3 h-3" />
              <span className="text-sm font-bold">{grids.length}</span>
            </div>
            <p className="text-[10px] text-text-muted">探方</p>
            {inProgressGrids > 0 && (
              <p className="text-[10px] text-success">{inProgressGrids} 进行中</p>
            )}
          </div>
          <div className="text-center p-2 rounded-lg bg-bg-secondary/40">
            <div className="flex items-center justify-center gap-1 text-info mb-0.5">
              <Waves className="w-3 h-3" />
              <span className="text-sm font-bold">{missions.length}</span>
            </div>
            <p className="text-[10px] text-text-muted">调查任务</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-bg-secondary/40">
            <div className="flex items-center justify-center gap-1 text-warning mb-0.5">
              <Gem className="w-3 h-3" />
              <span className="text-sm font-bold">{totalArtifacts}</span>
            </div>
            <p className="text-[10px] text-text-muted">出水文物</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

const SiteList = () => {
  const sites = useAppStore(s => s.sites);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredSites = useMemo(() => {
    return sites.filter(s => {
      if (search && !s.name.includes(search) && !s.code.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter && s.type !== typeFilter) return false;
      if (levelFilter && s.protectionLevel !== levelFilter) return false;
      if (statusFilter && s.status !== statusFilter) return false;
      return true;
    });
  }, [sites, search, typeFilter, levelFilter, statusFilter]);

  return (
    <div className="space-y-5">
      {/* 页头 */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">水下遗址档案</h1>
          <p className="text-sm text-text-muted mt-1">
            共 {sites.length} 处遗址档案 · 当前筛选 {filteredSites.length} 条
          </p>
        </div>
        <button className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          新建遗址档案
        </button>
      </div>

      {/* 筛选栏 */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* 搜索框 */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" strokeWidth={1.8} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索遗址名称、编号..."
              className="input-base pl-10 h-9"
            />
          </div>

          <div className="flex items-center gap-1 text-xs text-text-muted mr-1">
            <Filter className="w-3.5 h-3.5" />
            筛选:
          </div>

          <FilterDropdown
            label="遗址类型"
            value={typeFilter}
            icon={Anchor}
            options={Object.entries(siteTypeLabels).map(([v, l]) => ({ value: v, label: l }))}
            onChange={setTypeFilter}
          />
          <FilterDropdown
            label="保护级别"
            value={levelFilter}
            options={Object.entries(protectionLevelLabels).map(([v, l]) => ({ value: v, label: l }))}
            onChange={setLevelFilter}
          />
          <FilterDropdown
            label="工作阶段"
            value={statusFilter}
            options={Object.entries(siteStatusLabels).map(([v, l]) => ({ value: v, label: l }))}
            onChange={setStatusFilter}
          />
        </div>
      </div>

      {/* 遗址卡片网格 */}
      {filteredSites.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Anchor className="w-16 h-16 text-text-muted/40 mx-auto mb-4" strokeWidth={1} />
          <p className="text-text-muted">没有找到匹配的遗址</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">
          {filteredSites.map(site => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SiteList;
