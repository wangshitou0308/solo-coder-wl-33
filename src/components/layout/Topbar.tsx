import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Search,
  ChevronRight,
  Clock,
  Calendar,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDateTime } from '../../utils/format';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../utils/format';
import { Popover } from '../ui/Popover';

const breadcrumbMap: Record<string, { label: string; to?: string }[]> = {
  '/': [{ label: '总控驾驶舱' }],
  '/sites': [{ label: '遗址档案' }, { label: '遗址列表' }],
  '/missions': [{ label: '调查任务' }, { label: '任务列表' }],
  '/artifacts': [{ label: '出水文物' }, { label: '文物总览' }],
  '/grids-demo': [{ label: '探方管理' }, { label: '探方网格' }],
  '/lab': [{ label: '保护实验室' }, { label: '工作台' }],
  '/environment': [{ label: '环境监测' }, { label: '监测中心' }],
  '/reports': [{ label: '报告年鉴' }, { label: '报告中心' }],
};

const Topbar = () => {
  const location = useLocation();
  const alertsRaw = useAppStore(s => s.alerts);
  const pendingAlerts = alertsRaw.filter(a => a.status === 'pending').length;
  const alerts = alertsRaw.filter(a => a.status !== 'resolved').slice(0, 5);
  const [now, setNow] = useState(new Date().toISOString());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toISOString()), 60000);
    return () => clearInterval(t);
  }, []);

  // 计算面包屑
  let breadcrumb: { label: string; to?: string }[] = [];
  const path = location.pathname;

  // 处理详情页
  if (path.startsWith('/sites/') && path !== '/sites') {
    breadcrumb = [
      { label: '遗址档案', to: '/sites' },
      { label: '遗址详情' },
    ];
  } else if (path.startsWith('/missions/') && path !== '/missions') {
    breadcrumb = [
      { label: '调查任务', to: '/missions' },
      { label: '任务详情' },
    ];
  } else if (path.startsWith('/artifacts/') && path !== '/artifacts') {
    breadcrumb = [
      { label: '出水文物', to: '/artifacts' },
      { label: '文物详情' },
    ];
  } else {
    breadcrumb = breadcrumbMap[path] || [{ label: '首页' }];
  }

  return (
    <header className="h-16 shrink-0 border-b border-border/60 bg-gradient-to-r from-bg-secondary/80 via-bg-primary/60 to-bg-secondary/80 backdrop-blur-md flex items-center px-6 gap-4">
      {/* 面包屑 */}
      <nav className="flex items-center text-sm min-w-0">
        {breadcrumb.map((item, idx) => (
          <div key={idx} className="flex items-center min-w-0">
            {idx > 0 && (
              <ChevronRight className="w-3.5 h-3.5 mx-1.5 text-text-muted shrink-0" strokeWidth={2} />
            )}
            {item.to ? (
              <Link to={item.to} className="text-text-secondary hover:text-primary transition-colors truncate">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-text-primary truncate">{item.label}</span>
            )}
          </div>
        ))}
      </nav>

      <div className="flex-1" />

      {/* 搜索框 */}
      <div className="relative w-80 max-w-full hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" strokeWidth={1.8} />
        <input
          type="text"
          placeholder="搜索遗址/文物编号/任务..."
          className="input-base pl-9 h-9 text-sm"
        />
      </div>

      {/* 日期时间 */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-secondary/50 border border-border/40">
        <Calendar className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.8} />
        <span className="text-xs text-text-secondary">{formatDateTime(now).slice(0, 10)}</span>
        <span className="w-px h-3 bg-border/60" />
        <Clock className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.8} />
        <span className="text-xs text-text-secondary font-mono">{formatDateTime(now).slice(11)}</span>
      </div>

      {/* 告警铃铛 */}
      <Popover
        trigger={
          <button className="relative w-9 h-9 rounded-lg flex items-center justify-center bg-bg-secondary/50 border border-border/40 hover:border-primary/40 hover:bg-primary/10 transition-all">
            <Bell className="w-4 h-4 text-text-secondary" strokeWidth={1.8} />
            {pendingAlerts > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-[10px] text-white font-semibold flex items-center justify-center">
                {pendingAlerts > 9 ? '9+' : pendingAlerts}
              </span>
            )}
          </button>
        }
        className="w-80 p-0"
      >
        <div className="p-3 border-b border-border/60 flex items-center justify-between">
          <span className="font-serif text-sm font-semibold text-text-primary">最新告警</span>
          <Link to="/environment" className="text-xs text-primary hover:underline">
            查看全部
          </Link>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="p-6 text-center text-sm text-text-muted">暂无告警信息</div>
          ) : (
            alerts.map(a => (
              <div
                key={a.id}
                className={cn(
                  'p-3 border-b border-border/30 last:border-0 cursor-pointer hover:bg-bg-hover/60 transition-colors',
                  a.status === 'pending' && 'bg-danger/5'
                )}
              >
                <div className="flex items-start gap-2 mb-1">
                  <span className={cn(
                    'w-1.5 h-1.5 rounded-full mt-1.5 shrink-0',
                    a.level === 'danger' ? 'bg-danger' : 'bg-warning'
                  )} />
                  <span className="text-xs font-medium text-text-primary flex-1">{a.message}</span>
                </div>
                <div className="flex items-center justify-between pl-3.5">
                  <span className="text-[10px] text-text-muted">{formatDateTime(a.createdAt)}</span>
                  <span className={cn(
                    'tag border',
                    a.status === 'pending' ? 'bg-danger/15 text-danger border-danger/30' :
                    'bg-warning/15 text-warning border-warning/30'
                  )}>
                    {a.status === 'pending' ? '待处理' : '已确认'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Popover>

      {/* 用户头像 */}
      <Popover
        trigger={
          <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-bg-hover/60 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-xs font-semibold text-white">
              张
            </div>
            <span className="text-sm text-text-primary hidden xl:block">张明远</span>
          </button>
        }
        className="w-48 p-1.5"
      >
        <div className="p-2 mb-1 border-b border-border/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-xs font-semibold text-white">张</div>
            <div>
              <p className="text-sm font-medium text-text-primary">张明远</p>
              <p className="text-[10px] text-text-muted">项目管理员</p>
            </div>
          </div>
        </div>
        <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-text-secondary hover:bg-primary/10 hover:text-primary transition-colors">
          <User className="w-3.5 h-3.5" strokeWidth={1.8} />
          个人资料
        </button>
        <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-text-secondary hover:bg-primary/10 hover:text-primary transition-colors">
          <Settings className="w-3.5 h-3.5" strokeWidth={1.8} />
          系统设置
        </button>
        <div className="h-px bg-border/40 my-1" />
        <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-danger hover:bg-danger/10 transition-colors">
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
          退出登录
        </button>
      </Popover>
    </header>
  );
};

export default Topbar;
