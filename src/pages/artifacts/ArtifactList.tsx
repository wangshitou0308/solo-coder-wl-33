import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search, Filter, ChevronDown, Plus, Gem, Anchor, Archive,
  LayoutGrid, X, Calendar,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  dispositionLabels, dispositionColors, artifactStatusLabels, artifactStatusColors,
  siteTypeLabels, siteTypeColors,
} from '../../utils/constants';
import { cn, formatDate, truncateText } from '../../utils/format';
import { Artifact, Disposition, ArtifactStatus } from '../../types';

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
  const current = options.find(o => o.value === value)?.label || `全部${label}`;
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-2 px-3 h-9 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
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
        <div className="absolute z-20 top-full left-0 mt-1 min-w-[180px] glass-card p-1.5 shadow-glow max-h-72 overflow-y-auto">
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

const ArtifactCard = ({ artifact }: { artifact: Artifact }) => {
  const getSite = useAppStore(s => s.getSiteById);
  const site = getSite(artifact.siteId);

  return (
    <Link
      to={`/artifacts/${artifact.id}`}
      className="glass-card-hover group overflow-hidden flex flex-col"
    >
      <div className="relative h-44 bg-gradient-to-br from-warning/15 via-primary/5 to-transparent overflow-hidden">
        {artifact.photoUrl ? (
          <img
            src={artifact.photoUrl}
            alt={artifact.code}
            className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Gem className="w-16 h-16 text-warning/30" strokeWidth={1} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/40 to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[calc(100%-24px)]">
          <span className={cn('badge border shadow-sm text-[10px]', dispositionColors[artifact.disposition])}>
            {artifact.disposition === 'transferred' && artifact.transferTo
              ? `转运: ${truncateText(artifact.transferTo, 6)}`
              : dispositionLabels[artifact.disposition]}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={cn('tag shadow-sm text-[10px]', artifactStatusColors[artifact.status])}>
            {artifactStatusLabels[artifact.status]}
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-3.5">
          <p className="font-mono text-xs text-primary mb-1">{artifact.code}</p>
          <p className="font-serif text-base font-semibold text-text-primary leading-tight group-hover:text-gradient-primary transition-colors line-clamp-2">
            {artifact.name || artifact.material}
          </p>
        </div>
      </div>

      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-start gap-1.5">
            <Anchor className="w-3 h-3 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted">所属遗址</p>
              <p className="text-xs text-text-secondary truncate">{site?.name || '--'}</p>
            </div>
          </div>
          <div className="flex items-start gap-1.5">
            <LayoutGrid className="w-3 h-3 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted">探方</p>
              <p className="text-xs font-mono text-text-secondary">{artifact.gridCode}</p>
            </div>
          </div>
          <div className="flex items-start gap-1.5">
            <Gem className="w-3 h-3 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted">材质</p>
              <p className="text-xs text-text-secondary truncate">{artifact.material}</p>
            </div>
          </div>
          <div className="flex items-start gap-1.5">
            <Calendar className="w-3 h-3 text-text-muted mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted">断代</p>
              <p className="text-xs text-warning truncate">{artifact.initialEra}</p>
            </div>
          </div>
        </div>

        <div className="pt-2 mt-auto border-t border-border/40 flex items-center justify-between">
          <span className="text-[10px] text-text-muted">出水 {formatDate(artifact.extractedDate)}</span>
          <span className="text-[11px] text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
            查看详情 <ChevronDown className="w-3 h-3 -rotate-90" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const ArtifactList = () => {
  const location = useLocation();
  const sites = useAppStore(s => s.sites);
  const artifacts = useAppStore(s => s.artifacts);

  const locState = location.state as any;
  const initialSiteId = locState?.siteId || '';
  const initialMissionId = locState?.missionId || '';

  const [search, setSearch] = useState('');
  const [siteFilter, setSiteFilter] = useState<string>(initialSiteId);
  const [materialFilter, setMaterialFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dispositionFilter, setDispositionFilter] = useState('');
  const [missionFilter, setMissionFilter] = useState<string>(initialMissionId);

  useEffect(() => {
    if (initialSiteId) setSiteFilter(initialSiteId);
    if (initialMissionId) setMissionFilter(initialMissionId);
  }, [initialSiteId, initialMissionId]);

  const materialOptions = useMemo(() => {
    const mats = Array.from(new Set(artifacts.map(a => a.material))).sort();
    return mats.map(m => ({ value: m, label: m }));
  }, [artifacts]);

  const missionOptions = useMemo(() => {
    const missions = useAppStore.getState().missions;
    return missions
      .filter(m => !initialSiteId || m.siteId === initialSiteId)
      .sort((a, b) => b.timeIn.localeCompare(a.timeIn))
      .map(m => ({ value: m.id, label: `${m.code} · ${truncateText(m.title, 10)}` }));
  }, [artifacts, initialSiteId]);

  const filteredArtifacts = useMemo(() => {
    return artifacts.filter(a => {
      if (search && !a.code.toLowerCase().includes(search.toLowerCase())
        && !(a.name || a.material).toLowerCase().includes(search.toLowerCase())) return false;
      if (siteFilter && a.siteId !== siteFilter) return false;
      if (missionFilter && a.missionId !== missionFilter) return false;
      if (materialFilter && a.material !== materialFilter) return false;
      if (statusFilter && a.status !== statusFilter) return false;
      if (dispositionFilter && a.disposition !== dispositionFilter) return false;
      return true;
    }).sort((a, b) => b.extractedDate.localeCompare(a.extractedDate));
  }, [artifacts, search, siteFilter, missionFilter, materialFilter, statusFilter, dispositionFilter]);

  const stats = useMemo(() => {
    const counts = {
      discovered: 0, in_lab: 0, conserved: 0, stored: 0, exhibited: 0,
      byMaterial: {} as Record<string, number>,
    };
    artifacts.forEach(a => {
      counts[a.status]++;
      counts.byMaterial[a.material] = (counts.byMaterial[a.material] || 0) + 1;
    });
    return counts;
  }, [artifacts]);

  const activeFilterCount = [siteFilter, missionFilter, materialFilter, statusFilter, dispositionFilter].filter(Boolean).length;

  const clearAllFilters = () => {
    setSiteFilter('');
    setMissionFilter('');
    setMaterialFilter('');
    setStatusFilter('');
    setDispositionFilter('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gradient-primary">出水文物总览</h1>
          <p className="text-sm text-text-muted mt-1">
            共 {artifacts.length} 件文物档案 · 当前筛选 {filteredArtifacts.length} 条
          </p>
        </div>
        <button className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          新增文物档案
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="glass-card p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-text-muted">已发现</span>
            <span className="w-6 h-6 rounded bg-yellow-500/15 flex items-center justify-center">
              <Gem className="w-3 h-3 text-warning" />
            </span>
          </div>
          <p className="text-xl font-bold font-serif text-warning">{stats.discovered}</p>
        </div>
        <div className="glass-card p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-text-muted">实验室处理</span>
            <span className="w-6 h-6 rounded bg-blue-500/15 flex items-center justify-center">
              <Archive className="w-3 h-3 text-blue-400" />
            </span>
          </div>
          <p className="text-xl font-bold font-serif text-blue-400">{stats.in_lab}</p>
        </div>
        <div className="glass-card p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-text-muted">已保护</span>
            <span className="w-6 h-6 rounded bg-green-500/15 flex items-center justify-center">
              <Gem className="w-3 h-3 text-success" />
            </span>
          </div>
          <p className="text-xl font-bold font-serif text-success">{stats.conserved}</p>
        </div>
        <div className="glass-card p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-text-muted">已入库</span>
            <span className="w-6 h-6 rounded bg-gray-500/15 flex items-center justify-center">
              <Archive className="w-3 h-3 text-gray-400" />
            </span>
          </div>
          <p className="text-xl font-bold font-serif text-gray-400">{stats.stored}</p>
        </div>
        <div className="glass-card p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-text-muted">已展出</span>
            <span className="w-6 h-6 rounded bg-purple-500/15 flex items-center justify-center">
              <Gem className="w-3 h-3 text-purple-400" />
            </span>
          </div>
          <p className="text-xl font-bold font-serif text-purple-400">{stats.exhibited}</p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" strokeWidth={1.8} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索文物编号、名称、材质..."
              className="input-base pl-10 h-9"
            />
          </div>

          <div className="flex items-center gap-1 text-xs text-text-muted mr-1">
            <Filter className="w-3.5 h-3.5" />
            {activeFilterCount > 0 ? (
              <span>已选 {activeFilterCount} 项筛选</span>
            ) : (
              <span>筛选条件</span>
            )}
          </div>

          <FilterDropdown
            label="遗址"
            value={siteFilter}
            icon={Anchor}
            options={sites.map(s => ({ value: s.id, label: s.name }))}
            onChange={setSiteFilter}
          />
          {missionOptions.length > 0 && (
            <FilterDropdown
              label="任务"
              value={missionFilter}
              icon={Archive}
              options={missionOptions}
              onChange={setMissionFilter}
            />
          )}
          <FilterDropdown
            label="材质"
            value={materialFilter}
            icon={Gem}
            options={materialOptions}
            onChange={setMaterialFilter}
          />
          <FilterDropdown
            label="状态"
            value={statusFilter}
            icon={Archive}
            options={Object.entries(artifactStatusLabels).map(([v, l]) => ({ value: v, label: l }))}
            onChange={setStatusFilter}
          />
          <FilterDropdown
            label="去向"
            value={dispositionFilter}
            icon={Archive}
            options={Object.entries(dispositionLabels).map(([v, l]) => ({ value: v, label: l }))}
            onChange={setDispositionFilter}
          />

          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 px-3 h-9 rounded-lg text-xs text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> 清除全部
            </button>
          )}
        </div>
      </div>

      {filteredArtifacts.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Gem className="w-16 h-16 text-text-muted/30 mx-auto mb-4" strokeWidth={1} />
          <p className="text-text-muted mb-2">没有找到匹配的文物档案</p>
          <p className="text-xs text-text-muted">尝试调整筛选条件或搜索关键词</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filteredArtifacts.map(artifact => (
            <ArtifactCard key={artifact.id} artifact={artifact} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ArtifactList;
