import React, { useState } from 'react';
import { Task } from '../types';
import { 
  Plus, 
  Trash2, 
  User, 
  Calendar, 
  Clock, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  AlertOctagon,
  X
} from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onUpdateTaskStatus: (id: string, newStatus: Task['status']) => void;
  onDeleteTask: (id: string) => void;
}

export default function KanbanBoard({ 
  tasks, 
  onAddTask, 
  onUpdateTaskStatus, 
  onDeleteTask 
}: KanbanBoardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('8');

  // Filter conditions
  const [assignedFilter, setAssignedFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const lanes: Task['status'][] = ['Backlog', 'In Progress', 'In Review', 'Done'];

  const handleSumit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !assignedTo || !dueDate) return;

    onAddTask({
      title,
      description,
      assignedTo,
      status: 'Backlog',
      priority,
      dueDate,
      estimatedHours: Number(estimatedHours) || 0,
      actualHours: 0
    });

    setTitle('');
    setDescription('');
    setAssignedTo('');
    setPriority('Medium');
    setDueDate('');
    setEstimatedHours('8');
    setShowAddForm(false);
  };

  const getPriorityColor = (p: Task['priority']) => {
    switch (p) {
      case 'Critical':
        return 'bg-rose-50 border-rose-150 text-rose-700 font-bold';
      case 'High':
        return 'bg-orange-50 border-orange-150 text-orange-700';
      case 'Medium':
        return 'bg-blue-50 border-blue-150 text-blue-700';
      case 'Low':
      default:
        return 'bg-slate-100 border-slate-200 text-slate-600';
    }
  };

  const moveTask = (task: Task, direction: 'left' | 'right') => {
    const currentIndex = lanes.indexOf(task.status);
    let newIndex = currentIndex;
    if (direction === 'left' && currentIndex > 0) {
      newIndex = currentIndex - 1;
    } else if (direction === 'right' && currentIndex < lanes.length - 1) {
      newIndex = currentIndex + 1;
    }
    if (newIndex !== currentIndex) {
      onUpdateTaskStatus(task.id, lanes[newIndex]);
    }
  };

  // Extract unique assigned names
  const assignees = Array.from(new Set(tasks.map(t => t.assignedTo)));

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    const matchesAssignee = assignedFilter === 'All' || t.assignedTo === assignedFilter;
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    return matchesAssignee && matchesPriority;
  });

  // Calculate task summary hours
  const totalSpentHours = tasks.reduce((sum, t) => sum + t.actualHours, 0);
  const totalEstimatedHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0);

  return (
    <div className="space-y-6" id="tasks-board-view">
      {/* Control Actions & Hours Meter Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Filters and Search criteria */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mr-2 font-medium">
            <Filter className="w-4 h-4" />
            <span>Operational Filters</span>
          </div>
          <div>
            <select
              value={assignedFilter}
              onChange={e => setAssignedFilter(e.target.value)}
              className="bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-3 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="All">All Resources</option>
              {assignees.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-3 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
              <option value="Critical">Critical Priority</option>
            </select>
          </div>
        </div>

        {/* Task Hour Metrics & Add Button */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Total Resource Effort</span>
            <p className="text-xs font-semibold text-slate-705">
              {totalSpentHours}h actual / {totalEstimatedHours}h estimation
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors shadow-xs"
            id="create-task-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Create Portfolio Task</span>
          </button>
        </div>
      </div>

      {/* Adding task form Modal */}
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
              <Sparkles className="w-4 h-4 text-slate-500" />
              <span>Register New Task Log</span>
            </h4>
            <form onSubmit={handleSumit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Task Summary title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Implement security headers middleware"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Task Scope description</label>
                <textarea
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Summarize the core engineering dependencies or requirements..."
                  rows={3}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Assignee</label>
                  <input
                    type="text"
                    required
                    value={assignedTo}
                    onChange={e => setAssignedTo(e.target.value)}
                    placeholder="Kenji Sato"
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Critical Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as Task['priority'])}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    required
                    value={estimatedHours}
                    onChange={e => setEstimatedHours(e.target.value)}
                    min="1"
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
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
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kanban lanes content layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {lanes.map(lane => {
          const laneTasks = filteredTasks.filter(t => t.status === lane);
          return (
            <div key={lane} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col min-h-[500px]" id={`lane-${lane.toLowerCase()}`}>
              {/* Lane Header */}
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-800">{lane}</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-200/60 text-slate-700 rounded-full">
                    {laneTasks.length}
                  </span>
                </div>
              </div>

              {/* Lane Tasks Grid */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {laneTasks.length === 0 ? (
                  <div className="h-28 border border-dashed border-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-400 font-mono italic">
                    Lane empty
                  </div>
                ) : (
                  laneTasks.map(task => (
                    <div 
                      key={task.id} 
                      className="bg-white p-4 rounded-lg border border-slate-100 shadow-xs hover:border-slate-350 transition-all duration-300 group"
                      id={`task-card-${task.id}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono border-xs font-bold leading-none ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 rounded p-0.5 transition-all duration-200"
                          title="Delete tasks permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h5 className="text-xs font-bold text-slate-800 mt-2 leading-snug line-clamp-2">
                        {task.title}
                      </h5>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed line-clamp-3">
                        {task.description}
                      </p>

                      {/* Detail nodes footer */}
                      <div className="mt-4 pt-3 border-t border-slate-50 flex flex-wrap gap-2 items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1 text-slate-600 font-semibold truncate max-w-[110px]" title={`Assigned resource: ${task.assignedTo}`}>
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{task.assignedTo}</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-450 font-mono font-medium">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{task.estimatedHours}h</span>
                        </div>
                      </div>

                      {/* Lane toggle actions inside card container */}
                      <div className="mt-3.5 pt-2 border-t border-slate-50 flex justify-between items-center bg-slate-50/70 p-1.5 rounded-md">
                        <button
                          onClick={() => moveTask(task, 'left')}
                          disabled={lane === 'Backlog'}
                          className="p-1 rounded hover:bg-white text-slate-400 hover:text-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                          title="Move Left"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[9px] text-slate-400 font-medium">Update Status</span>
                        <button
                          onClick={() => moveTask(task, 'right')}
                          disabled={lane === 'Done'}
                          className="p-1 rounded hover:bg-white text-slate-400 hover:text-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                          title="Move Right"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
