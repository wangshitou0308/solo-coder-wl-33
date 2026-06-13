import { useState } from 'react';
import { GridSquare } from '../../types';
import {
  gridStatusLabels, gridStatusBgColors, gridStatusBorderColors,
} from '../../utils/constants';
import { cn, formatDate } from '../../utils/format';
import { X, User, Calendar as CalendarIcon, Gem, FileText } from 'lucide-react';

interface Props {
  grids: GridSquare[];
  rows: number;
  cols: number;
  unitSize: number;
  interactive?: boolean;
  onSelectGrid?: (grid: GridSquare) => void;
}

const STATUS_ORDER: Record<string, number> = {
  pending: 0, in_progress: 1, completed: 2, backfilled: 3,
};

const GridMap = ({ grids, rows, cols, unitSize, interactive = true, onSelectGrid }: Props) => {
  const [hoverGrid, setHoverGrid] = useState<GridSquare | null>(null);
  const [selectedGrid, setSelectedGrid] = useState<GridSquare | null>(null);

  // 按行列索引
  const gridMap = new Map<string, GridSquare>();
  grids.forEach(g => gridMap.set(`${g.row}-${g.col}`, g));

  // 统计
  const stats = grids.reduce((acc, g) => {
    acc[g.status] = (acc[g.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // 自适应格子尺寸
  const gridCount = rows * cols;
  const minCell = gridCount > 100 ? 28 : gridCount > 60 ? 36 : gridCount > 30 ? 44 : 52;
  const gap = gridCount > 60 ? 2 : 3;

  const handleSelect = (g: GridSquare) => {
    if (!interactive) return;
    setSelectedGrid(g);
    onSelectGrid?.(g);
  };

  return (
    <div className="space-y-4">
      {/* 图例 */}
      <div className="flex flex-wrap items-center gap-4">
        {(['pending', 'in_progress', 'completed', 'backfilled'] as const).map(s => (
          <div key={s} className="flex items-center gap-2 text-xs text-text-secondary">
            <span className={cn(
              'w-4 h-4 rounded border',
              gridStatusBgColors[s],
              gridStatusBorderColors[s]
            )} />
            <span>{gridStatusLabels[s]}</span>
            <span className="text-text-muted">({stats[s] || 0})</span>
          </div>
        ))}
        <div className="ml-auto text-xs text-text-muted">
          共 {rows}×{cols} = {rows * cols} 个探方 · 每个探方 {unitSize}×{unitSize}米
        </div>
      </div>

      {/* 网格区域 */}
      <div className="relative glass-card p-5 overflow-x-auto">
        <div className="flex flex-col items-center">
          {/* 顶部刻度 */}
          <div className="flex" style={{ paddingLeft: 28, gap }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="flex items-end justify-center text-[10px] text-text-muted font-mono"
                style={{ width: minCell, height: 20, marginRight: gap }}
              >
                {String(c + 1).padStart(2, '0')}
              </div>
            ))}
          </div>

          {/* 行 */}
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex items-center" style={{ gap, marginBottom: r < rows - 1 ? gap : 0 }}>
              {/* 行号 */}
              <div
                className="flex items-center justify-center text-[10px] text-text-muted font-mono shrink-0"
                style={{ width: 24, height: minCell, marginRight: 4 }}
              >
                {String(r + 1).padStart(2, '0')}
              </div>
              {Array.from({ length: cols }).map((_, c) => {
                const g = gridMap.get(`${r}-${c}`);
                const isHover = hoverGrid?.id === g?.id;
                const isSelected = selectedGrid?.id === g?.id;
                if (!g) return null;
                return (
                  <button
                    key={g.id}
                    onClick={() => handleSelect(g)}
                    onMouseEnter={() => setHoverGrid(g)}
                    onMouseLeave={() => setHoverGrid(null)}
                    className={cn(
                      'relative rounded-md border-2 transition-all duration-200 flex flex-col items-center justify-center',
                      gridStatusBgColors[g.status],
                      gridStatusBorderColors[g.status],
                      interactive && 'cursor-pointer hover:scale-105 hover:shadow-glow hover:z-10',
                      isSelected && 'ring-2 ring-primary/70 scale-110 z-20 shadow-glow',
                      g.status === 'in_progress' && !isSelected && 'animate-pulse-slow'
                    )}
                    style={{
                      width: minCell,
                      height: minCell,
                    }}
                    title={`${g.code} - ${gridStatusLabels[g.status]}`}
                  >
                    <span className={cn(
                      'font-mono leading-none',
                      minCell > 40 ? 'text-[10px]' : 'text-[8px]',
                      g.status === 'pending' ? 'text-gray-500' : 'text-white'
                    )}>
                      {String(r + 1).padStart(2, '0')}{String(c + 1).padStart(2, '0')}
                    </span>
                    {g.artifactCount > 0 && minCell > 36 && (
                      <span className={cn(
                        'absolute top-0.5 right-0.5 rounded-full flex items-center justify-center font-semibold leading-none',
                        'bg-white/90 text-bg-primary w-3.5 h-3.5',
                        minCell > 44 ? 'text-[9px]' : 'text-[7px]'
                      )}>
                        {g.artifactCount}
                      </span>
                    )}
                    {isHover && g.excavator && minCell <= 40 && (
                      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] bg-black/80 text-white px-1.5 py-0.5 rounded z-30 pointer-events-none">
                        {g.excavator}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* 坐标提示 */}
        {hoverGrid && (
          <div className="mt-4 pt-3 border-t border-border/40 flex items-center gap-4 text-xs text-text-secondary">
            <span className="font-mono text-primary">{hoverGrid.code}</span>
            <span>第 {hoverGrid.row + 1} 行 / 第 {hoverGrid.col + 1} 列</span>
            <span className={cn('badge', gridStatusBgColors[hoverGrid.status], gridStatusBorderColors[hoverGrid.status], 'text-white/90')}>
              {gridStatusLabels[hoverGrid.status]}
            </span>
            {hoverGrid.excavator && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" /> {hoverGrid.excavator}
              </span>
            )}
            {hoverGrid.artifactCount > 0 && (
              <span className="flex items-center gap-1 text-warning">
                <Gem className="w-3 h-3" /> 出土 {hoverGrid.artifactCount} 件
              </span>
            )}
          </div>
        )}
      </div>

      {/* 探方详情弹层 */}
      {selectedGrid && (
        <div className="glass-card p-4 border-l-4" style={{ borderLeftColor: selectedGrid.status === 'completed' ? '#4ecdc4' : selectedGrid.status === 'in_progress' ? '#00b8d4' : '#78909c' }}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-serif text-lg font-bold text-text-primary">
                  探方 {selectedGrid.code}
                </h3>
                <span className={cn('badge border text-xs',
                  selectedGrid.status === 'completed' ? 'bg-success/20 text-success border-success/30' :
                  selectedGrid.status === 'in_progress' ? 'bg-primary/20 text-primary border-primary/30' :
                  'bg-gray-500/20 text-gray-300 border-gray-500/30'
                )}>
                  {gridStatusLabels[selectedGrid.status]}
                </span>
              </div>
              <p className="text-xs text-text-muted">
                第 {selectedGrid.row + 1} 行 · 第 {selectedGrid.col + 1} 列 · {unitSize}×{unitSize} 米
              </p>
            </div>
            <button
              onClick={() => setSelectedGrid(null)}
              className="w-7 h-7 rounded-md flex items-center justify-center text-text-muted hover:text-primary hover:bg-primary/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="space-y-1">
              <div className="data-label flex items-center gap-1"><User className="w-3 h-3" /> 发掘负责人</div>
              <div className="data-value">{selectedGrid.excavator || '未指定'}</div>
            </div>
            <div className="space-y-1">
              <div className="data-label flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> 开始日期</div>
              <div className="data-value">{selectedGrid.startDate ? formatDate(selectedGrid.startDate) : '--'}</div>
            </div>
            <div className="space-y-1">
              <div className="data-label flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> 结束日期</div>
              <div className="data-value">{selectedGrid.endDate ? formatDate(selectedGrid.endDate) : '--'}</div>
            </div>
            <div className="space-y-1">
              <div className="data-label flex items-center gap-1"><Gem className="w-3 h-3" /> 出土文物</div>
              <div className="data-value text-warning font-semibold">{selectedGrid.artifactCount} 件</div>
            </div>
          </div>
          {selectedGrid.notes && (
            <div className="mt-3 pt-3 border-t border-border/40">
              <div className="data-label flex items-center gap-1 mb-1">
                <FileText className="w-3 h-3" /> 工作记录
              </div>
              <p className="text-sm text-text-secondary">{selectedGrid.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GridMap;
