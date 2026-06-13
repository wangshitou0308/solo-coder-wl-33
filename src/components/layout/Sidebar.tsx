import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Anchor,
  Grid3X3,
  Waves,
  Gem,
  FlaskConical,
  Gauge,
  FileText,
  Shell,
  AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../utils/format';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '总控驾驶舱', key: 'dashboard' },
  { to: '/sites', icon: Anchor, label: '遗址档案', key: 'sites', badge: 'totalSites' },
  { to: '/grids-demo', icon: Grid3X3, label: '探方管理', key: 'grids' },
  { to: '/missions', icon: Waves, label: '调查任务', key: 'missions' },
  { to: '/artifacts', icon: Gem, label: '出水文物', key: 'artifacts', badge: 'totalArtifacts' },
  { to: '/lab', icon: FlaskConical, label: '保护实验室', key: 'lab' },
  { to: '/environment', icon: Gauge, label: '环境监测', key: 'environment' },
  { to: '/reports', icon: FileText, label: '报告年鉴', key: 'reports' },
];

const Sidebar = () => {
  const location = useLocation();
  const sites = useAppStore(s => s.sites);
  const artifacts = useAppStore(s => s.artifacts);
  const missions = useAppStore(s => s.missions);
  const alerts = useAppStore(s => s.alerts);
  const grids = useAppStore(s => s.grids);

  const stats = {
    totalSites: sites.length,
    totalArtifacts: artifacts.length,
    activeMissions: missions.filter(m => m.status === 'ongoing' || m.status === 'planned').length,
    pendingAlerts: alerts.filter(a => a.status === 'pending').length,
    inProgressGrids: grids.filter(g => g.status === 'in_progress').length,
    inLabArtifacts: artifacts.filter(a => a.status === 'in_lab').length,
  };
  const pendingAlerts = stats.pendingAlerts;

  const getBadge = (badgeKey?: string) => {
    if (!badgeKey) return null;
    const value = stats[badgeKey as keyof typeof stats];
    return typeof value === 'number' ? value : null;
  };

  return (
    <aside className="w-64 shrink-0 h-screen flex flex-col bg-gradient-to-b from-[#081c31] to-[#061528] border-r border-border">
      {/* Logo区域 */}
      <div className="h-20 flex items-center gap-3 px-6 border-b border-border/60">
        <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-glow shrink-0">
          <Shell className="w-6 h-6 text-white" strokeWidth={1.8} />
          <div className="absolute inset-0 rounded-xl bg-primary/20 animate-pulse-slow" />
        </div>
        <div className="min-w-0">
          <h1 className="font-serif text-base font-bold text-gradient-primary leading-tight truncate">
            水下考古记录
          </h1>
          <p className="text-[11px] text-text-muted mt-0.5 leading-tight">
            Underwater Archaeology System
          </p>
        </div>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-0.5">
        <p className="text-[10px] uppercase tracking-widest text-text-muted/80 font-semibold px-4 mb-2 mt-1">
          功能导航
        </p>
        {navItems.map(({ to, icon: Icon, label, key, badge }) => {
          const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
          const badgeValue = getBadge(badge);
          const showAlertDot = key === 'environment' && pendingAlerts > 0;
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'nav-item group relative',
                isActive && 'nav-item-active'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-text-muted group-hover:text-primary'
                )}
                strokeWidth={1.8}
              />
              <span className="flex-1">{label}</span>
              {badgeValue !== null && badgeValue > 0 && (
                <span className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded-full font-medium',
                  isActive ? 'bg-primary/20 text-primary' : 'bg-text-muted/15 text-text-secondary'
                )}>
                  {badgeValue}
                </span>
              )}
              {showAlertDot && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 pulse-dot text-danger" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* 底部用户与告警 */}
      <div className="border-t border-border/60 p-4 space-y-3">
        {pendingAlerts > 0 && (
          <div className="rounded-lg bg-danger/10 border border-danger/30 p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-danger shrink-0" />
              <span className="text-xs font-semibold text-danger">环境告警提醒</span>
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-danger/20 text-danger">
                {pendingAlerts} 条待处理
              </span>
            </div>
            <p className="text-[11px] text-text-muted leading-snug">
              请及时前往「环境监测」查看并处置
            </p>
          </div>
        )}
        <div className="flex items-center gap-3 rounded-lg bg-bg-secondary/50 p-2.5 border border-border/40">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/60 to-primary-dark/60 flex items-center justify-center text-sm font-semibold text-white">
            张
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-text-primary truncate">张明远</p>
            <p className="text-[11px] text-text-muted truncate">项目管理员</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
