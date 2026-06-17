import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  DollarSign, 
  Calendar,
  Briefcase
} from 'lucide-react';
import { ProjectInfo, Milestone, Task, BudgetLineItem, ProjectRisk } from '../types';
import SafeChartContainer from './SafeChartContainer';

interface KPIsProps {
  project: ProjectInfo;
  milestones: Milestone[];
  tasks: Task[];
  budget: BudgetLineItem[];
  risks: ProjectRisk[];
}

export default function KPIs({ project, milestones, tasks, budget, risks }: KPIsProps) {
  // Budget stats
  const totalAllocated = budget.reduce((sum, item) => sum + item.allocated, 0);
  const totalSpent = budget.reduce((sum, item) => sum + item.spent, 0);
  const totalForecasted = budget.reduce((sum, item) => sum + item.forecasted, 0);
  const budgetBurnRate = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  // Task stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress' || t.status === 'In Review').length;
  const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Milestone stats
  const completedMilestones = milestones.filter(m => m.status === 'Completed').length;
  const milestoneCompletionRate = milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0;

  // Risk values
  const openRisks = risks.filter(r => r.status === 'Open');
  const criticalRisksCount = openRisks.filter(r => r.probability === 'High' && r.impact === 'High').length;

  const chartData = budget.map(item => ({
    category: item.category,
    Allocated: item.allocated,
    Spent: item.spent,
    Forecasted: item.forecasted
  }));

  // Task priorities for pie chart
  const priorityCounts = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(priorityCounts).map(([name, value]) => ({ name, value }));
  const COLORS = {
    Low: '#94a3b8',      // slate 400
    Medium: '#3b82f6',   // blue 500
    High: '#f97316',     // orange 500
    Critical: '#ef4444'  // red 500
  };

  return (
    <div className="space-y-6" id="kpi-dashboard-view">
      {/* Prime Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric Card 1: Budget */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between" id="metric-budget">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Budget Consumed</p>
              <h3 className="text-2xl font-semibold mt-1 text-slate-800">
                ${totalSpent.toLocaleString()}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                of ${totalAllocated.toLocaleString()} allocated
              </p>
            </div>
            <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
              <span>Usage Ratio</span>
              <span>{budgetBurnRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetBurnRate > 90 ? 'bg-rose-500' : budgetBurnRate > 75 ? 'bg-amber-500' : 'bg-sky-500'
                }`}
                style={{ width: `${Math.min(budgetBurnRate, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric Card 2: Milestones */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between" id="metric-milestones">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Schedule Progress</p>
              <h3 className="text-2xl font-semibold mt-1 text-slate-800">
                {completedMilestones} / {milestones.length}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Milestones delivered</p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
              <span>Completion Rate</span>
              <span>{milestoneCompletionRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                style={{ width: `${milestoneCompletionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric Card 3: Tasks */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between" id="metric-tasks">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Task Execution</p>
              <h3 className="text-2xl font-semibold mt-1 text-slate-800">
                {completedTasks} / {totalTasks}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{inProgressTasks} currently in progress</p>
            </div>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
              <span>Task Progress</span>
              <span>{taskCompletionRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                style={{ width: `${taskCompletionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric Card 4: Risks */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between" id="metric-risks">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Project Risk Level</p>
              <h3 className="text-2xl font-semibold mt-1 text-slate-800">
                {openRisks.length} Active
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {criticalRisksCount} high risk triggers open
              </p>
            </div>
            <div className={`p-2.5 rounded-lg ${criticalRisksCount > 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-amber-50 text-amber-600'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
              criticalRisksCount > 0 ? 'bg-rose-50 text-rose-700 border border-rose-150' :
              openRisks.length > 2 ? 'bg-amber-50 text-amber-700 border border-amber-150' : 
              'bg-emerald-50 text-emerald-750 border border-emerald-150'
            }`}>
              {criticalRisksCount > 0 ? 'Critical Attention Required' : openRisks.length > 2 ? 'Elevated Alert' : 'Stable Health'}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Budget Allocation Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">Financial Forecast by Domain</h4>
              <p className="text-xs text-slate-500">Allocated vs. Actual spent across cost centers</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Forecasted spend: ${totalForecasted.toLocaleString()}</span>
            </div>
          </div>
          <div className="h-[280px]">
            <SafeChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                    labelClassName="text-xs font-semibold text-slate-700"
                  />
                  <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                  <Bar dataKey="Allocated" fill="#cbd5e1" name="Allocated Budget" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#3b82f6" name="Actual Spent" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>

        {/* Task Priority Distribution */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Task Priorities Matrix</h4>
            <p className="text-xs text-slate-500">Outstanding task load indexed by urgency</p>
          </div>
          {pieData.length > 0 ? (
            <div className="h-[200px]" id="priority-distribution-chart">
              <SafeChartContainer>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #f1f5f9' }}
                      itemStyle={{ fontSize: 11 }}
                    />
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[entry.name as keyof typeof COLORS] || '#94a3b8'} 
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </SafeChartContainer>
            </div>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-xs text-slate-400">
              No tasks currently tracked
            </div>
          )}

          {/* Priority Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50">
            {Object.entries(COLORS).map(([priority, color]) => {
              const count = tasks.filter(t => t.priority === priority).length;
              return (
                <div key={priority} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="capitalize">{priority}</span>
                  <span className="text-slate-400 font-mono ml-auto">({count})</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
