import React, { useState } from 'react';
import { ResourceAllocation, Task } from '../types';
import { 
  Users, 
  UserCheck, 
  Activity, 
  AlertTriangle, 
  Wrench, 
  ArrowRightLeft, 
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface ResourceDashboardProps {
  resources: ResourceAllocation[];
  tasks: Task[];
  onReassignTask: (taskId: string, targetAssigneeName: string) => void;
  onAdjustCapacity?: (id: string, newCapacity: number) => void;
}

export default function ResourceDashboard({ 
  resources, 
  tasks, 
  onReassignTask, 
  onAdjustCapacity 
}: ResourceDashboardProps) {
  const [selectedTaskToShift, setSelectedTaskToShift] = useState<string>('');
  const [targetRepresentative, setTargetRepresentative] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Group tasks by assignee
  const getTasksByResource = (name: string) => {
    return tasks.filter(t => t.assignedTo === name);
  };

  const getLoadStatus = (spent: number, max: number) => {
    const ratio = (spent / max) * 100;
    if (ratio > 100) return { label: 'Overloaded', color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900', barColor: 'bg-rose-500' };
    if (ratio > 75) return { label: 'Optimal Match', color: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900', barColor: 'bg-amber-500' };
    return { label: 'Underutilized Capacity', color: 'text-emerald-700 dark:text-emerald-405 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900', barColor: 'bg-emerald-500' };
  };

  const handleBalanceWorkload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskToShift || !targetRepresentative) return;

    const taskToShift = tasks.find(t => t.id === selectedTaskToShift);
    if (!taskToShift) return;

    onReassignTask(selectedTaskToShift, targetRepresentative);
    setSuccessMsg(`Successfully reassigned task "${taskToShift.title}" to ${targetRepresentative}`);
    setSelectedTaskToShift('');
    setTargetRepresentative('');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6" id="resource-allocation-view">
      {/* Top Resource statistics summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Resource count card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Core Staffing Registry</span>
            <h3 className="text-2xl font-bold mt-1 text-slate-800 dark:text-white">{resources.length} Allocated</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active resource columns</p>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Overall load card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Total Logged Load</span>
            <h3 className="text-2xl font-bold mt-1 text-slate-800 dark:text-white">
              {tasks.reduce((acc, t) => acc + (t.status === 'Done' ? t.actualHours : t.estimatedHours), 0)} hrs
            </h3>
            <p className="text-xs text-slate-505 dark:text-slate-400 mt-0.5">Across planned task items</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Warning Indicator */}
        {resources.some(r => r.allocatedHours > r.maxCapacity) ? (
          <div className="bg-rose-50 dark:bg-rose-95 w-90/10 p-5 rounded-xl border border-rose-100 dark:border-rose-900 flex items-center gap-3">
            <div className="p-2.5 bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-450 rounded-lg animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-800 dark:text-rose-400">Over-Commitment Warnings Detected</h4>
              <p className="text-[11px] text-rose-650 dark:text-rose-300 leading-normal mt-0.5">
                Certain resources span hour loads that exceed baseline caps. Deploy the Workload Balancer below.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-5 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-400">Stable Resource Balance</h4>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-350 leading-normal mt-0.5">
                Staff requirements comply fully within configured resource capacity limits.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main resource loading rows list */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-55 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-white">Engineering Resources Load Matrix</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Daily & weekly capacity limits contrasted with task backlog weight</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-850">
          {resources.map((resource) => {
            const resourceTasks = getTasksByResource(resource.name);
            const totalHours = resourceTasks.reduce((sum, t) => sum + (t.status === 'Done' ? t.actualHours : t.estimatedHours), 0);
            const statusMeta = getLoadStatus(totalHours, resource.maxCapacity);
            const ratio = (totalHours / resource.maxCapacity) * 100;

            return (
              <div key={resource.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                {/* Employee badge profiles */}
                <div className="flex items-center gap-3.5 min-w-[240px]">
                  <div className="w-10 h-10 bg-slate-900 dark:bg-slate-800 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {resource.name.split(' ').map(n => n.charAt(0)).join('')}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white">{resource.name}</h5>
                    <p className="text-[11px] font-semibold text-slate-450 dark:text-slate-400">{resource.role}</p>
                  </div>
                </div>

                {/* Loading status details in middle columns */}
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-baseline text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold">{totalHours} hrs assigned / {resource.maxCapacity} hrs max capacity</span>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${statusMeta.color}`}>
                      {statusMeta.label} ({ratio.toFixed(0)}%)
                    </span>
                  </div>

                  {/* High Quality loading metric indicator */}
                  <div className="w-full bg-slate-100 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden relative">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${statusMeta.barColor}`} 
                      style={{ width: `${Math.min(ratio, 100)}%` }} 
                    />
                  </div>
                </div>

                {/* Sub-tasks tracked count and edit capability */}
                <div className="flex items-center gap-4 text-xs lg:min-w-[150px] justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Active Tasks</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{resourceTasks.length} Assigned</p>
                  </div>

                  {onAdjustCapacity && (
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Shift Base Limit</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <button 
                          onClick={() => onAdjustCapacity(resource.id, Math.max(80, resource.maxCapacity - 20))}
                          className="bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-701 dark:text-white px-1.5 py-0.5 rounded font-mono text-[10px] hover:bg-slate-200"
                        >
                          -20h
                        </button>
                        <button 
                          onClick={() => onAdjustCapacity(resource.id, Math.min(240, resource.maxCapacity + 20))}
                          className="bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-701 dark:text-white px-1.5 py-0.5 rounded font-mono text-[10px] hover:bg-slate-200"
                        >
                          +20h
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic interactive Workload Balancer Control Pane */}
      <div className="bg-slate-900 border border-slate-800 text-slate-200 rounded-xl p-5 shadow-lg space-y-4" id="workload-balancer-form">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-405 flex items-center gap-1.5 text-indigo-400">
            <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
            <span>Interactive Workload Balancer</span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Optimize engineering allocations. Quickly shift tasks from overallocated resources to members with open capacities (e.g., reassigning tasks from overloaded Marcus Brody to Kenji Sato).
          </p>
        </div>

        {successMsg && (
          <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-900/50 text-emerald-350 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-450" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleBalanceWorkload} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
          {/* Pick task to reassign */}
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Select Task to Balance</label>
            <select
              value={selectedTaskToShift}
              onChange={e => setSelectedTaskToShift(e.target.value)}
              required
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
            >
              <option value="">-- Choose active Task --</option>
              {tasks.filter(t => t.status !== 'Done').map(task => (
                <option key={task.id} value={task.id}>
                  {task.assignedTo}: {task.title} ({task.estimatedHours}h)
                </option>
              ))}
            </select>
          </div>

          {/* Place target employee */}
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Assign to Resource with capacity</label>
            <select
              value={targetRepresentative}
              onChange={e => setTargetRepresentative(e.target.value)}
              required
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
            >
              <option value="">-- Pick target member --</option>
              {resources.map(res => {
                const totalHours = getTasksByResource(res.name).reduce((sum, t) => sum + (t.status === 'Done' ? t.actualHours : t.estimatedHours), 0);
                const isOver = totalHours >= res.maxCapacity;
                return (
                  <option key={res.id} value={res.name} disabled={isOver}>
                    {res.name} (Load: {totalHours}/{res.maxCapacity}h) {isOver ? ' - OVERLOADED' : ' - RECEPTIVE'}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Trigger button */}
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg p-2.5 flex items-center justify-center gap-1.5 select-none transition-colors"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>Balance Target Allocation</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
