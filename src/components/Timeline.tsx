import React, { useState } from 'react';
import { Milestone, ProjectInfo } from '../types';
import { 
  Calendar, 
  CheckCircle2, 
  Hourglass, 
  AlertCircle, 
  PlusCircle, 
  User, 
  Flag,
  ChevronRight,
  TrendingUp,
  X
} from 'lucide-react';

interface TimelineProps {
  project: ProjectInfo;
  milestones: Milestone[];
  onAddMilestone: (milestone: Omit<Milestone, 'id'>) => void;
  onToggleMilestoneStatus: (id: string) => void;
}

export default function Timeline({ 
  project, 
  milestones, 
  onAddMilestone, 
  onToggleMilestoneStatus 
}: TimelineProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [phase, setPhase] = useState('Execution');
  const [owner, setOwner] = useState('');

  const sortedMilestones = [...milestones].sort((a, b) => 
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate || !owner) return;
    
    onAddMilestone({
      title,
      dueDate,
      status: 'Pending',
      phase,
      owner
    });

    setTitle('');
    setDueDate('');
    setPhase('Execution');
    setOwner('');
    setShowAddForm(false);
  };

  const getStatusIcon = (status: Milestone['status']) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'In Progress':
        return <Hourglass className="w-5 h-5 text-sky-500 animate-spin-slow" />;
      case 'Delayed':
        return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'Pending':
      default:
        return <Hourglass className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusClass = (status: Milestone['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 border-emerald-100 text-emerald-800';
      case 'In Progress':
        return 'bg-sky-50 border-sky-100 text-sky-850';
      case 'Delayed':
        return 'bg-rose-50 border-rose-100 text-rose-800';
      case 'Pending':
      default:
        return 'bg-slate-50 border-slate-100 text-slate-600';
    }
  };

  // Build high-level project phase metadata for Gantt style phase tracker
  const phases = Array.from(new Set(milestones.map(m => m.phase)));

  return (
    <div className="space-y-6" id="milestones-timeline-view">
      {/* Project Schedule Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Timeframe Registry</span>
            <h3 className="text-lg font-semibold text-slate-800 mt-1">Lifecycle Phases & Schedule Progress</h3>
            <p className="text-xs text-slate-500">Scheduled delivery period: {project.startDate} to {project.endDate}</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-medium transition-colors"
            id="add-milestone-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Critical Milestone</span>
          </button>
        </div>

        {/* Phase progress visualizer */}
        <div className="mt-6 pt-6 border-t border-slate-55 flex flex-col md:flex-row gap-4 justify-between">
          {phases.map((p, index) => {
            const phaseMilestones = milestones.filter(m => m.phase === p);
            const doneCount = phaseMilestones.filter(m => m.status === 'Completed').length;
            const percentage = phaseMilestones.length > 0 ? (doneCount / phaseMilestones.length) * 100 : 0;
            return (
              <div key={p} className="flex-1 min-w-[150px] bg-slate-50 p-4 rounded-lg border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 truncate">{p}</span>
                  <span className="text-xs font-mono text-slate-400">#{index + 1}</span>
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-lg font-bold text-slate-800">{doneCount}</span>
                  <span className="text-xs text-slate-400">/{phaseMilestones.length} completed</span>
                </div>
                {/* Micro progress line */}
                <div className="w-full bg-slate-200 h-1 mt-2.5 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-800 transition-all duration-300" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Adding a milestone Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 relative">
            <button 
              onClick={() => setShowAddForm(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Flag className="w-4 h-4 text-slate-500" />
              <span>Register Project Milestone</span>
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Milestone Description</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Core API Endpoints Production Verification"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Project Phase</label>
                  <select
                    value={phase}
                    onChange={e => setPhase(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Inception">Inception</option>
                    <option value="Design & Sync">Design & Sync</option>
                    <option value="Execution">Execution</option>
                    <option value="Verification">Verification</option>
                    <option value="Shutdown">Shutdown</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Milestone Owner</label>
                <input
                  type="text"
                  required
                  value={owner}
                  onChange={e => setOwner(e.target.value)}
                  placeholder="Employee Full Name"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-950 text-white rounded-lg text-xs font-medium hover:bg-slate-900 transition-colors"
                >
                  Confirm Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Horizontal / Sequence Milestone Line */}
      <div className="overflow-x-auto pb-4 pt-2">
        <div className="min-w-[800px] px-6 relative flex items-start justify-between">
          {/* Chronological bar line behind nodes */}
          <div className="absolute top-[26px] left-[50px] right-[50px] h-0.5 bg-slate-100 z-0" />
          
          {sortedMilestones.map((m, index) => {
            const isCompleted = m.status === 'Completed';
            const isCurrent = m.status === 'In Progress';
            return (
              <div key={m.id} className="relative z-10 flex flex-col items-center text-center w-40 flex-shrink-0">
                {/* Node Dot Wrapper */}
                <button 
                  onClick={() => onToggleMilestoneStatus(m.id)}
                  title="Click to toggle completion state"
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 shadow-sm transition-all duration-300 ${
                    isCompleted ? 'bg-emerald-50 border-emerald-500 scale-105' :
                    isCurrent ? 'bg-sky-50 border-sky-400 ring-4 ring-sky-50' : 
                    'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {getStatusIcon(m.status)}
                </button>
                
                {/* Detailed Node card beneath */}
                <div className="mt-3.5 space-y-1">
                  <span className="text-[10px] font-mono tracking-wider font-semibold text-slate-400 uppercase">
                    {new Date(m.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <h5 className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-2 max-w-[140px] mx-auto">
                    {m.title}
                  </h5>
                  <div className="flex flex-col items-center pt-1 gap-1">
                    <span className="text-[9px] px-2 py-0.5 font-semibold text-slate-500 bg-slate-100 rounded-full">
                      {m.phase}
                    </span>
                    <span className="text-[9px] text-slate-400 flex items-center gap-0.5 truncate max-w-[110px]" title={`Owner: ${m.owner}`}>
                      <User className="w-2.5 h-2.5 text-slate-350" />
                      {m.owner.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Milestones Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-55 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-800">Critical Milestones Registry</h4>
          <span className="text-xs font-mono text-slate-400">
            {milestones.filter(m => m.status === 'Completed').length} / {milestones.length} completed
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-450 uppercase tracking-wider text-[10px] font-semibold">
                <th className="p-4 pl-6">Milestone Definition</th>
                <th className="p-4">Project Phase</th>
                <th className="p-4">Target Date</th>
                <th className="p-4">Lead Owner</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedMilestones.map(m => (
                <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="p-1 px-1.5 font-mono text-[9px] bg-slate-100 rounded-md text-slate-600 font-semibold" title="Milestone Unique Identifier">
                        {m.id.toUpperCase()}
                      </div>
                      <span className={`font-semibold text-slate-800 ${m.status === 'Completed' ? 'line-through text-slate-400 font-normal' : ''}`}>
                        {m.title}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600 font-medium">{m.phase}</td>
                  <td className="p-4 font-mono text-slate-600 font-medium">
                    {new Date(m.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="p-4 text-slate-600 font-medium flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-slate-150 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-500">
                      {m.owner.charAt(0)}
                    </div>
                    <span>{m.owner}</span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2.5 py-1 text-[10px] font-semibold tracking-wide rounded-full border ${getStatusClass(m.status)}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="p-4 text-right pr-6">
                    <button
                      onClick={() => onToggleMilestoneStatus(m.id)}
                      className={`text-[10px] font-semibold transition-colors ${
                        m.status === 'Completed' ? 'text-slate-400 hover:text-slate-600' : 'text-slate-905 hover:text-sky-600'
                      }`}
                    >
                      {m.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
