import React, { useState } from 'react';
import { Task, Milestone } from '../types';
import { 
  CalendarDays, 
  Clock, 
  Sliders, 
  ChevronLeft, 
  ChevronRight, 
  Info,
  Layers,
  Sparkles,
  RefreshCw,
  Plus,
  PlayCircle
} from 'lucide-react';

interface GanttChartProps {
  tasks: Task[];
  milestones: Milestone[];
  onUpdateTaskDate?: (id: string, newDueDate: string) => void;
  onUpdateTaskHours?: (id: string, estimatedHours: number) => void;
}

export default function GanttChart({ tasks, milestones, onUpdateTaskDate, onUpdateTaskHours }: GanttChartProps) {
  const [zoomLevel, setZoomLevel] = useState<'Weeks' | 'Months'>('Weeks');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  
  // Interactive selected item for detailed popover
  const [selectedItem, setSelectedItem] = useState<{
    id: string;
    type: 'task' | 'milestone';
    title: string;
    dueDate: string;
    status: string;
    owner: string;
    hours?: number;
  } | null>(null);

  // Generate calendar days/weeks for the timeline grid
  // Using 2026 dates surrounding current project timeline (Jan to Sep 2026)
  const getTimelineColumns = () => {
    if (zoomLevel === 'Months') {
      return [
        { label: 'Jan 2026', start: new Date('2026-01-01'), end: new Date('2026-01-31') },
        { label: 'Feb 2026', start: new Date('2026-02-01'), end: new Date('2026-02-28') },
        { label: 'Mar 2026', start: new Date('2026-03-01'), end: new Date('2026-03-31') },
        { label: 'Apr 2026', start: new Date('2026-04-01'), end: new Date('2026-04-30') },
        { label: 'May 2026', start: new Date('2026-05-01'), end: new Date('2026-05-31') },
        { label: 'Jun 2026', start: new Date('2026-06-01'), end: new Date('2026-06-30') },
        { label: 'Jul 2026', start: new Date('2026-07-01'), end: new Date('2026-07-31') },
        { label: 'Aug 2026', start: new Date('2026-08-01'), end: new Date('2026-08-31') },
        { label: 'Sep 2026', start: new Date('2026-09-01'), end: new Date('2026-09-30') },
      ];
    } else {
      // Return 12 core bi-weekly blocks across execution timeframe
      return [
        { label: 'Jan W1-2', start: new Date('2026-01-01'), end: new Date('2026-01-15') },
        { label: 'Jan W3-4', start: new Date('2026-01-16'), end: new Date('2026-01-31') },
        { label: 'Feb W1-2', start: new Date('2026-02-01'), end: new Date('2026-02-15') },
        { label: 'Feb W3-4', start: new Date('2026-02-16'), end: new Date('2026-02-28') },
        { label: 'Mar W1-2', start: new Date('2026-03-01'), end: new Date('2026-03-15') },
        { label: 'Mar W3-4', start: new Date('2026-03-16'), end: new Date('2026-03-31') },
        { label: 'Apr W1-2', start: new Date('2026-04-01'), end: new Date('2026-04-15') },
        { label: 'Apr W3-4', start: new Date('2026-04-16'), end: new Date('2026-04-30') },
        { label: 'May W1-2', start: new Date('2026-05-01'), end: new Date('2026-05-15') },
        { label: 'May W3-4', start: new Date('2026-05-16'), end: new Date('2026-05-31') },
        { label: 'Jun W1-2', start: new Date('2026-06-01'), end: new Date('2026-06-15') },
        { label: 'Jun W3-4', start: new Date('2026-06-16'), end: new Date('2026-06-30') },
        { label: 'Jul W1-2', start: new Date('2026-07-01'), end: new Date('2026-07-15') },
        { label: 'Jul W3-4', start: new Date('2026-07-16'), end: new Date('2026-07-31') },
        { label: 'Aug W1-2', start: new Date('2026-08-01'), end: new Date('2026-08-15') },
        { label: 'Aug W3-4', start: new Date('2026-08-16'), end: new Date('2026-08-31') },
        { label: 'Sep W1-2', start: new Date('2026-09-01'), end: new Date('2026-09-15') },
        { label: 'Sep W3-4', start: new Date('2026-09-16'), end: new Date('2026-09-30') },
      ];
    }
  };

  const columns = getTimelineColumns();

  // Project baseline start is 2026-01-10, end is 2026-09-30
  const baselineStart = new Date('2026-01-10');
  const baselineEnd = new Date('2026-09-30');
  const totalDurationMs = baselineEnd.getTime() - baselineStart.getTime();

  // Helper routine to compute position on Gantt grid
  const getGanttSpan = (itemDateStr: string, fallbackOffsetDays: number = 2) => {
    const itemDate = new Date(itemDateStr);
    
    // Clamp date inside project duration limits
    let dateToUse = itemDate;
    if (itemDate < baselineStart) dateToUse = baselineStart;
    if (itemDate > baselineEnd) dateToUse = baselineEnd;

    const startOffsetMs = dateToUse.getTime() - baselineStart.getTime();
    const percentStart = (startOffsetMs / totalDurationMs) * 100;
    
    // We mock duration span for visualization (e.g. 15% to 25% length)
    const durationPercent = 12; 
    const finalStart = Math.max(0, Math.min(percentStart - durationPercent, 85));

    return {
      left: `${finalStart.toFixed(1)}%`,
      width: `${durationPercent}%`
    };
  };

  const filteredTasks = tasks.filter(t => {
    if (filterStatus === 'All') return true;
    return t.status === filterStatus;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5" id="interactive-gantt-board">
      {/* Chart Control Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-500 text-indigo-500" />
            <span>Interactive Portfolio Gantt Planner</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chronological project execution visualizer. Click bars to inspect critical metadata or adjust milestones.
          </p>
        </div>

        {/* Action Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Zoom Selector */}
          <div className="flex items-center bg-slate-50 dark:bg-slate-800 p-1 rounded-lg border border-slate-100 dark:border-slate-700 text-[11px] font-bold">
            <button
              onClick={() => setZoomLevel('Weeks')}
              className={`px-3 py-1 rounded-md transition-colors ${
                zoomLevel === 'Weeks' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Weeks View
            </button>
            <button
              onClick={() => setZoomLevel('Months')}
              className={`px-3 py-1 rounded-md transition-colors ${
                zoomLevel === 'Months' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Months View
            </button>
          </div>

          {/* Lane filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Backlog">Backlog Only</option>
            <option value="In Progress">In Progress Only</option>
            <option value="In Review">In Review Only</option>
            <option value="Done">Completed</option>
          </select>
        </div>
      </div>

      {/* Gantt Grid Panel wrapper */}
      <div className="border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/20 dark:bg-slate-950/20">
        {/* Timeline Columns Header */}
        <div className="grid grid-cols-12 border-b border-slate-100 dark:border-slate-800 text-[10px] font-mono tracking-wider uppercase font-semibold text-slate-400 dark:text-slate-500 divide-x divide-slate-100 dark:divide-slate-800">
          <div className="col-span-3 p-3 bg-slate-50/80 dark:bg-slate-900/80 text-left font-bold text-slate-600 dark:text-slate-300">
            Work Stream
          </div>
          <div className="col-span-9 p-3 bg-white dark:bg-slate-900 flex justify-between relative">
            {columns.slice(0, 6).map((col, index) => (
              <span key={index} className="flex-1 text-center truncate px-1">
                {col.label}
              </span>
            ))}
          </div>
        </div>

        {/* Grid Swimlanes */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Section A: MILESTONES (Diamonds / Badges) */}
          <div className="grid grid-cols-12 items-center divide-x divide-slate-100 dark:divide-slate-800">
            <div className="col-span-3 p-3 bg-slate-50/30 dark:bg-slate-900/30 font-bold text-xs text-slate-500 dark:text-slate-405 self-stretch flex items-center">
              Target Milestones
            </div>
            
            <div className="col-span-9 p-3 relative h-16 flex items-center bg-white dark:bg-slate-900">
              {/* Timeline background grid stripes */}
              <div className="absolute inset-0 flex justify-between pointer-events-none opacity-5 px-4 dark:opacity-10">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="w-px h-full bg-slate-800" />
                ))}
              </div>

              {/* Milestones nodes map */}
              {milestones.map(m => {
                const span = getGanttSpan(m.dueDate, 1);
                const isCompleted = m.status === 'Completed';
                const isDelayed = m.status === 'Delayed';
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedItem({
                      id: m.id,
                      type: 'milestone',
                      title: m.title,
                      dueDate: m.dueDate,
                      status: m.status,
                      owner: m.owner
                    })}
                    style={{ left: span.left }}
                    className={`absolute p-1 py-1.5 rounded-lg border text-[9px] font-bold shadow-xs truncate max-w-[120px] transition-all duration-300 hover:scale-105 select-none active:scale-95 ${
                      isCompleted 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-250 dark:border-emerald-800'
                        : isDelayed
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-250 dark:border-rose-800 animate-pulse'
                        : 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-250 dark:border-sky-850'
                    }`}
                    title={`Milestone: ${m.title} (${m.dueDate})`}
                  >
                    🚀 {m.id.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section B: PORTFOLIO TASKS Swimlanes */}
          {filteredTasks.map((task) => {
            const span = getGanttSpan(task.dueDate, 3);
            const isDone = task.status === 'Done';
            const isActive = task.status === 'In Progress';
            
            return (
              <div key={task.id} className="grid grid-cols-12 items-center divide-x divide-slate-100 dark:divide-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                {/* Title & assignee info */}
                <div className="col-span-3 p-3">
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={task.title}>
                    {task.title}
                  </h5>
                  <span className="text-[10px] text-slate-450 dark:text-slate-400 font-medium">
                    Owner: {task.assignedTo}
                  </span>
                </div>

                {/* Progress bar stream column */}
                <div className="col-span-9 p-3 relative h-14 flex items-center bg-white dark:bg-slate-900">
                  {/* Stripes */}
                  <div className="absolute inset-0 flex justify-between pointer-events-none opacity-5 px-4 dark:opacity-10">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="w-px h-full bg-slate-800" />
                    ))}
                  </div>

                  {/* Horizontal Bar */}
                  <button
                    onClick={() => setSelectedItem({
                      id: task.id,
                      type: 'task',
                      title: task.title,
                      dueDate: task.dueDate,
                      status: task.status,
                      owner: task.assignedTo,
                      hours: task.estimatedHours
                    })}
                    style={{ left: span.left, width: span.width }}
                    className={`absolute h-8 rounded-lg border text-left p-2 flex flex-col justify-center transition-all duration-300 hover:ring-2 hover:ring-indigo-400 select-none ${
                      isDone 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-450 border-slate-200 dark:border-slate-700' 
                        : isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border-indigo-250 dark:border-indigo-800'
                        : 'bg-blue-50 dark:bg-blue-950/40 text-blue-850 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-bold w-full truncate">
                      <span className="truncate">{task.title.substring(0, 15)}...</span>
                      <span>{task.estimatedHours}h</span>
                    </div>
                    {/* Inner progress index line */}
                    <div className="w-full bg-black/5 dark:bg-white/10 h-0.5 mt-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${isDone ? 'bg-slate-400' : 'bg-indigo-500'}`} 
                        style={{ width: isDone ? '100%' : isActive ? '50%' : '15%' }} 
                      />
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Item Detailed Popover Dialog */}
      {selectedItem && (
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-150 dark:border-slate-700/80 relative transition-all animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-[9px] font-mono tracking-wider uppercase font-bold rounded-full ${
                selectedItem.type === 'milestone' 
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' 
                  : 'bg-indigo-100 text-indigo-805 dark:bg-indigo-950/40 dark:text-indigo-300'
              }`}>
                {selectedItem.type} Details
              </span>
              <span className="text-slate-350">•</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Date: {selectedItem.dueDate}</span>
            </div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">{selectedItem.title}</h4>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-1">
              <span>Assigned/Lead: {selectedItem.owner}</span>
              {selectedItem.hours && <span>• Estimated load: {selectedItem.hours} hrs</span>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedItem.type === 'task' && onUpdateTaskHours && (
              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-1.5 rounded-lg">
                <span className="text-[10px] font-semibold text-slate-500">Shift load:</span>
                <input
                  type="number"
                  min="4"
                  max="120"
                  defaultValue={selectedItem.hours || 8}
                  onChange={(e) => {
                    const hrs = Number(e.target.value);
                    if (!isNaN(hrs) && hrs > 0) {
                      onUpdateTaskHours(selectedItem.id, hrs);
                    }
                  }}
                  className="w-12 border-none text-center text-xs font-bold text-slate-800 dark:text-white bg-transparent outline-none focus:ring-0"
                />
                <span className="text-[10px] text-slate-400 font-bold">hrs</span>
              </div>
            )}

            <button
              onClick={() => setSelectedItem(null)}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-white dark:bg-slate-700 dark:hover:bg-slate-650 rounded-lg text-[10px] font-bold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
