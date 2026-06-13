import { ReactNode, useRef, useState, useEffect } from 'react';
import { cn } from '../../utils/format';

interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export const Popover = ({ trigger, children, className, position = 'bottom-right' }: PopoverProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const posClasses: Record<string, string> = {
    'bottom-right': 'top-full right-0 mt-2',
    'bottom-left': 'top-full left-0 mt-2',
    'top-right': 'bottom-full right-0 mb-2',
    'top-left': 'bottom-full left-0 mb-2',
  };

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            'absolute z-50 glass-card',
            posClasses[position],
            className
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: ReactNode;
}

export const Modal = ({ open, onClose, title, children, size = 'md', footer }: ModalProps) => {
  if (!open) return null;
  const sizeClasses: Record<string, string> = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in">
      <div className={cn('glass-card w-full flex flex-col max-h-[90vh]', sizeClasses[size])}>
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-border/60 shrink-0">
            <h3 className="font-serif text-base font-semibold text-text-primary">{title}</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-md flex items-center justify-center text-text-muted hover:text-primary hover:bg-primary/10 transition-colors"
            >
              ×
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 p-4 border-t border-border/60 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface TabProps {
  tabs: Array<{ key: string; label: string; icon?: ReactNode }>;
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export const Tabs = ({ tabs, activeKey, onChange, className }: TabProps) => (
  <div className={cn('flex items-center gap-1 p-1 rounded-lg bg-bg-secondary/40 border border-border/40', className)}>
    {tabs.map(tab => (
      <button
        key={tab.key}
        onClick={() => onChange(tab.key)}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
          activeKey === tab.key
            ? 'bg-primary/20 text-primary shadow-sm'
            : 'text-text-secondary hover:text-primary hover:bg-primary/5'
        )}
      >
        {tab.icon}
        {tab.label}
      </button>
    ))}
  </div>
);

interface DataFieldProps {
  label: string;
  value?: ReactNode;
  className?: string;
}

export const DataField = ({ label, value, className }: DataFieldProps) => (
  <div className={cn('space-y-1', className)}>
    <div className="data-label">{label}</div>
    <div className="data-value">{value || '--'}</div>
  </div>
);
