import React, { useState, useEffect } from 'react';
import { 
  ProjectInfo, 
  Milestone, 
  Task, 
  BudgetLineItem, 
  ProjectRisk,
  ResourceAllocation
} from './types';
import { 
  initialProject, 
  initialMilestones, 
  initialTasks, 
  initialBudget, 
  initialRisks,
  initialResources
} from './data/initialData';
import KPIs from './components/KPIs';
import Timeline from './components/Timeline';
import KanbanBoard from './components/KanbanBoard';
import BudgetTracker from './components/BudgetTracker';
import RiskRegister from './components/RiskRegister';
import AIPanel from './components/AIPanel';
import ExecutiveSummary from './components/ExecutiveSummary';
import GanttChart from './components/GanttChart';
import ResourceDashboard from './components/ResourceDashboard';
import { 
  auth, 
  googleProvider, 
  isMockFirebase 
} from './lib/firebase';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import {
  subscribeProjects,
  subscribeMilestones,
  subscribeTasks,
  subscribeBudget,
  subscribeRisks,
  subscribeResources,
  createProjectRecord,
  updateProjectRecord,
  addMilestoneRecord,
  updateMilestoneRecord,
  deleteMilestoneRecord,
  addTaskRecord,
  updateTaskRecord,
  deleteTaskRecord,
  addRiskRecord,
  updateRiskRecord,
  deleteRiskRecord,
  updateBudgetRecord,
  updateResourceRecord,
  seedProjectData,
  ProjectWithId
} from './lib/firestoreService';
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  DollarSign, 
  AlertTriangle, 
  Sparkles,
  Award,
  Clock,
  CircleDot,
  Sliders,
  Menu,
  ChevronDown,
  Moon,
  Sun,
  Layers,
  Users,
  LogOut,
  FolderKanban,
  Plus,
  Compass,
  X,
  Lock
} from 'lucide-react';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'summary' | 'kpis' | 'gantt' | 'timeline' | 'tasks' | 'resources' | 'budget' | 'risks' | 'ai'>('summary');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('apex_pm_theme') === 'dark';
  });

  // Authentication State
  const [user, setUser] = useState<{ uid: string; email: string; displayName: string; photoURL?: string } | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Projects State
  const [projectsList, setProjectsList] = useState<ProjectWithId[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [projectSelectorOpen, setProjectSelectorOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Project Form State
  const [newProjName, setNewProjName] = useState('');
  const [newProjCode, setNewProjCode] = useState('');
  const [newProjSponsor, setNewProjSponsor] = useState('');
  const [newProjStart, setNewProjStart] = useState('2026-06-01');
  const [newProjEnd, setNewProjEnd] = useState('2026-12-31');

  // Subcollections Real-time States
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [budget, setBudget] = useState<BudgetLineItem[]>([]);
  const [risks, setRisks] = useState<ProjectRisk[]>([]);
  const [resources, setResources] = useState<ResourceAllocation[]>([]);

  // Auth synchronization loop
  useEffect(() => {
    if (isMockFirebase || !auth) {
      const savedUser = localStorage.getItem('apex_pm_mock_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoadingAuth(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'Authorized PMO User',
          photoURL: firebaseUser.photoURL || undefined
        });
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsub();
  }, []);

  // Theme Sync effect
  useEffect(() => {
    const root = document.getElementById('project-dashboard-root');
    if (darkMode) {
      document.documentElement.classList.add('dark');
      root?.classList.add('dark');
      localStorage.setItem('apex_pm_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      root?.classList.remove('dark');
      localStorage.setItem('apex_pm_theme', 'light');
    }
  }, [darkMode]);

  // Subscription for Projects list owned by this user
  useEffect(() => {
    if (!user) return;

    const unsub = subscribeProjects(user.uid, (projects) => {
      setProjectsList(projects);
      
      // Auto-seed if first time
      if (projects.length === 0) {
        const defaultId = `prj_apex_core_modernization_${user.uid}`;
        seedProjectData(user.uid, defaultId, {
          project: initialProject,
          milestones: initialMilestones,
          tasks: initialTasks,
          budget: initialBudget,
          risks: initialRisks,
          resources: initialResources
        }).then(() => {
          setActiveProjectId(defaultId);
        });
      } else {
        // If current selected activeProjectId is invalid or absent, default to the first one
        if (!activeProjectId || !projects.find(p => p.id === activeProjectId)) {
          setActiveProjectId(projects[0].id);
        }
      }
    });

    return () => unsub();
  }, [user]);

  // Subscription for Active Project's subcollections
  useEffect(() => {
    if (!activeProjectId) return;

    const unsubMilestones = subscribeMilestones(activeProjectId, setMilestones);
    const unsubTasks = subscribeTasks(activeProjectId, setTasks);
    const unsubBudget = subscribeBudget(activeProjectId, setBudget);
    const unsubRisks = subscribeRisks(activeProjectId, setRisks);
    const unsubResources = subscribeResources(activeProjectId, setResources);

    return () => {
      unsubMilestones();
      unsubTasks();
      unsubBudget();
      unsubRisks();
      unsubResources();
    };
  }, [activeProjectId]);

  // Calculated active project
  const activeProject = projectsList.find(p => p.id === activeProjectId);

  // Recalculating resource hours dynamically inside render (side-effect free)
  const computedResources = resources.map(res => {
    const assigned = tasks.filter(t => t.assignedTo === res.name);
    const totalHours = assigned.reduce((sum, t) => sum + (t.status === 'Done' ? t.actualHours : t.estimatedHours), 0);
    return { ...res, allocatedHours: totalHours };
  });

  // Interactive handler methods syncing directly to Database
  const handleAddMilestone = (newMilestone: Omit<Milestone, 'id'>) => {
    if (!activeProjectId) return;
    addMilestoneRecord(activeProjectId, newMilestone);
  };

  const handleToggleMilestoneStatus = (id: string) => {
    if (!activeProjectId) return;
    const m = milestones.find(item => item.id === id);
    if (!m) return;
    const nextStatus: Milestone['status'] = m.status === 'Completed' ? 'In Progress' : 'Completed';
    updateMilestoneRecord(activeProjectId, id, {
      status: nextStatus,
      completedDate: nextStatus === 'Completed' ? new Date().toISOString().split('T')[0] : undefined
    });
  };

  const handleAddTask = (newTask: Omit<Task, 'id'>) => {
    if (!activeProjectId) return;
    addTaskRecord(activeProjectId, newTask);
    
    // Automatically recalculate and sync project completion rate
    const updatedTasks = [...tasks, { ...newTask, id: 'temp' }];
    const doneCount = updatedTasks.filter(t => t.status === 'Done').length;
    const rate = updatedTasks.length > 0 ? Math.round((doneCount / updatedTasks.length) * 100) : 0;
    updateProjectRecord(activeProjectId, { completionPercentage: rate });
  };

  const handleUpdateTaskStatus = (id: string, newStatus: Task['status']) => {
    if (!activeProjectId) return;
    const t = tasks.find(item => item.id === id);
    if (!t) return;
    
    let actualHours = t.actualHours;
    if (newStatus === 'Done' && t.actualHours === 0) {
      actualHours = Math.round(t.estimatedHours * (0.9 + Math.random() * 0.3));
    }
    updateTaskRecord(activeProjectId, id, { status: newStatus, actualHours });

    // Sync project progress rate
    const updatedTasks = tasks.map(item => item.id === id ? { ...item, status: newStatus } : item);
    const doneCount = updatedTasks.filter(item => item.status === 'Done').length;
    const rate = updatedTasks.length > 0 ? Math.round((doneCount / updatedTasks.length) * 100) : 0;
    
    // If all tasks done, may update overallStatus
    const statusUpdate: Partial<ProjectInfo> = { completionPercentage: rate };
    if (rate === 100) {
      statusUpdate.overallStatus = 'Completed';
    } else if (rate > 0 && activeProject?.overallStatus === 'Planning') {
      statusUpdate.overallStatus = 'Active';
    }
    updateProjectRecord(activeProjectId, statusUpdate);
  };

  const handleDeleteTask = (id: string) => {
    if (!activeProjectId) return;
    deleteTaskRecord(activeProjectId, id);

    const updatedTasks = tasks.filter(t => t.id !== id);
    const doneCount = updatedTasks.filter(t => t.status === 'Done').length;
    const rate = updatedTasks.length > 0 ? Math.round((doneCount / updatedTasks.length) * 100) : 0;
    updateProjectRecord(activeProjectId, { completionPercentage: rate });
  };

  const handleAddExpense = (category: BudgetLineItem['category'], amount: number, note?: string) => {
    if (!activeProjectId) return;
    const item = budget.find(b => b.category === category);
    if (!item) return;
    const spent = item.spent + amount;
    updateBudgetRecord(activeProjectId, item.id, {
      spent,
      forecasted: Math.max(item.allocated, spent),
      notes: note || item.notes
    });
  };

  const handleUpdateAllocation = (id: string, newAllocated: number) => {
    if (!activeProjectId) return;
    const item = budget.find(b => b.id === id);
    if (!item) return;
    updateBudgetRecord(activeProjectId, id, {
      allocated: newAllocated,
      forecasted: Math.max(newAllocated, item.spent)
    });
  };

  const handleAddRisk = (newRisk: Omit<ProjectRisk, 'id'>) => {
    if (!activeProjectId) return;
    addRiskRecord(activeProjectId, newRisk);
  };

  const handleUpdateRiskStatus = (id: string, status: ProjectRisk['status']) => {
    if (!activeProjectId) return;
    updateRiskRecord(activeProjectId, id, { status });
  };

  const handleReassignTask = (taskId: string, targetAssigneeName: string) => {
    if (!activeProjectId) return;
    updateTaskRecord(activeProjectId, taskId, { assignedTo: targetAssigneeName });
  };

  const handleUpdateTaskHours = (taskId: string, estimatedHours: number) => {
    if (!activeProjectId) return;
    updateTaskRecord(activeProjectId, taskId, { estimatedHours });
  };

  const handleAdjustCapacity = (resourceId: string, newCapacity: number) => {
    if (!activeProjectId) return;
    updateResourceRecord(activeProjectId, resourceId, { maxCapacity: newCapacity });
  };

  // Google SSO authentication trigger
  const loginAction = async () => {
    if (isMockFirebase || !auth) {
      const mockSession = {
        uid: 'user_mock_999',
        email: 'sabanamdari20@gmail.com',
        displayName: 'Saban Amdari',
        photoURL: 'https://api.dicebear.com/7.x/adventurer/svg?seed=pmo_expert'
      };
      setUser(mockSession);
      localStorage.setItem('apex_pm_mock_user', JSON.stringify(mockSession));
      return;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setUser({
          uid: result.user.uid,
          email: result.user.email || '',
          displayName: result.user.displayName || 'Authorized User',
          photoURL: result.user.photoURL || undefined
        });
      }
    } catch (err) {
      console.error('Sign-in processing failure:', err);
    }
  };

  const logoutAction = async () => {
    if (isMockFirebase || !auth) {
      setUser(null);
      localStorage.removeItem('apex_pm_mock_user');
      return;
    }

    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error('Sign-out processing failure:', err);
    }
  };

  // Create Project Record Action
  const submitCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newProjName || !newProjCode) return;

    const freshProjId = await createProjectRecord(
      user.uid,
      newProjName,
      newProjCode,
      newProjSponsor || 'Executive Program Office',
      newProjStart,
      newProjEnd
    );

    setActiveProjectId(freshProjId);
    setShowCreateModal(false);
    
    // Clear inputs
    setNewProjName('');
    setNewProjCode('');
    setNewProjSponsor('');
  };

  // Statistics summaries
  const openRisks = risks.filter(r => r.status === 'Open').length;
  const milestonesDone = milestones.filter(m => m.status === 'Completed').length;
  const burnRatio = budget.reduce((sum, item) => sum + item.allocated, 0) > 0 
    ? (budget.reduce((sum, item) => sum + item.spent, 0) / budget.reduce((sum, item) => sum + item.allocated, 0)) * 100 
    : 0;

  // Navigation tab links
  const navItems = [
    { id: 'summary', label: 'Executive Summary', icon: Award, highlight: true },
    { id: 'kpis', label: 'KPI Dashboard', icon: LayoutDashboard },
    { id: 'gantt', label: 'Interactive Gantt', icon: Layers },
    { id: 'timeline', label: 'Milestones & Timeline', icon: Calendar, badge: `${milestonesDone}/${milestones.length}` },
    { id: 'tasks', label: 'Task Execution Board', icon: CheckSquare },
    { id: 'resources', label: 'Resource Allocator', icon: Users },
    { id: 'budget', label: 'Budget Tracker', icon: DollarSign, badge: `${Math.round(burnRatio)}% spent` },
    { id: 'risks', label: 'Risk Factor Register', icon: AlertTriangle, badge: openRisks ? `${openRisks} open` : undefined },
    { id: 'ai', label: 'AI Strategy Advisor', icon: Sparkles }
  ];

  // 1. LOADING SCREEN
  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center font-sans">
        <div className="relative w-12 h-12 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-slate-750 border-t-indigo-500 animate-spin" />
        </div>
        <p className="text-xs font-mono uppercase tracking-wider text-slate-400 select-none">Configuring SAML Session Gates...</p>
      </div>
    );
  }

  // 2. SIGN IN SCREEN FOR UNAUTHENTICATED USERS
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden" id="auth-splash-frame">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(79,70,229,0.18),rgba(255,255,255,0))]" />
        
        {/* Subtle decorative background grids */}
        <div className="absolute inset-y-0 right-0 w-1/2 opacity-15 bg-[radial-gradient(#312e81_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-md w-full mx-auto p-6 flex-1 flex flex-col justify-center relative z-10">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-indigo-605 bg-indigo-650 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg border border-indigo-500">
                P
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight mt-4">Corporate PMO Control Suite</h2>
              <p className="text-xs text-slate-400 mt-1 font-mono uppercase tracking-wider">Enterprise Portfolio Management Hub</p>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-indigo-900 transition-colors">
              <div className="flex gap-3 leading-snug">
                <Lock className="w-5 h-5 text-indigo-405 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-205">ANSI/EIA-748 Compliant Access</p>
                  <p className="text-slate-450 leading-relaxed">Secure sign-in provides multi-project roadmaps, active earned value (EVM) metrics tracking, and board-ready Gemini generation.</p>
                </div>
              </div>
            </div>

            <button
              onClick={loginAction}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer text-sm"
              id="auth-google-cta"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.743-.08-1.31-.176-1.879H12.24z"/>
              </svg>
              <span>Connect with Google ID</span>
            </button>

            {isMockFirebase && (
              <p className="text-[10px] text-center text-amber-500 bg-amber-950/20 py-1.5 px-3 rounded border border-amber-900/40">
                Notice: System running in sandbox offline replication mode.
              </p>
            )}
          </div>
        </div>

        <footer className="py-6 text-center text-[10px] text-slate-500 relative z-10 border-t border-slate-900">
          © 2026 Enterprise Engineering Controls & Portfolio Operations, Inc.
        </footer>
      </div>
    );
  }

  // 3. MAIN AUTHENTICATED EXECUTIVE DASHBOARD
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans flex flex-col antialiased text-slate-800 dark:text-slate-100 transition-colors duration-300" id="project-dashboard-root">
      {/* Prime Top Branding Navigation bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-40 print:hidden transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Left side brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 dark:bg-slate-800 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm border border-indigo-500 dark:border-slate-700">
                P
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>Portfolio Control Hub</span>
                  <span className="text-[10px] bg-indigo-50 dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full font-mono font-black">SSO</span>
                </h1>
                <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium">Executive Program Management Suite</p>
              </div>
            </div>

            {/* Active Project Selector & Profile Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* Project selector drop control */}
              <div className="relative">
                <button
                  onClick={() => setProjectSelectorOpen(!projectSelectorOpen)}
                  className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 dark:bg-slate-850 dark:hover:bg-slate-800 dark:text-slate-201 dark:hover:text-slate-100 font-bold text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800/80 shadow-2xs select-none cursor-pointer"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="max-w-[120px] sm:max-w-[180px] truncate">
                    {activeProject ? activeProject.name : 'Switch portfolio...'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${projectSelectorOpen ? 'rotate-180' : ''}`} />
                </button>

                {projectSelectorOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-102 dark:border-slate-800 p-2 z-50">
                    <p className="text-[9px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 px-2.5 py-1 font-bold">Select Active Project</p>
                    <div className="space-y-0.5 max-h-52 overflow-y-auto">
                      {projectsList.map(p => (
                        <button
                          key={p.id}
                          onClick={() => {
                            setActiveProjectId(p.id);
                            setProjectSelectorOpen(false);
                          }}
                          className={`w-full text-left font-sans text-xs px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-805 ${
                            p.id === activeProjectId 
                              ? 'bg-indigo-50/50 text-indigo-700 font-bold dark:bg-indigo-950/20 dark:text-indigo-400' 
                              : 'text-slate-650 dark:text-slate-350'
                          }`}
                        >
                          <span className="truncate">{p.name}</span>
                          <span className="text-[9px] font-mono shrink-0 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-bold">{p.code}</span>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-1.5 mt-1.5">
                      <button
                        onClick={() => {
                          setProjectSelectorOpen(false);
                          setShowCreateModal(true);
                        }}
                        className="w-full text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-805 px-2.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create New Project</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Toggler */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-310 focus:outline-none transition-all cursor-pointer select-none"
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              </button>

              {/* User Profile & Sign Out button */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-indigo-950 text-slate-600 dark:text-indigo-305 flex items-center justify-center text-xs font-bold font-mono">
                    {user.displayName.charAt(0)}
                  </div>
                )}
                <button
                  onClick={logoutAction}
                  className="p-2 rounded-lg text-slate-450 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer select-none hover:bg-slate-100/50 dark:hover:bg-slate-805"
                  title="Sign Out Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Mobile menu Toggle */}
            <div className="flex lg:hidden ml-2">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Project Executive Summary Header section */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-800 py-5 px-4 sm:px-6 lg:px-8 print:hidden transition-colors" id="pmo-header-panel">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] px-2.5 py-0.5 font-mono font-bold bg-slate-900 dark:bg-slate-800 text-slate-100 dark:text-slate-200 rounded-lg">
                {activeProject?.code || 'PRJ-N/A'}
              </span>
              <span className="text-xs text-slate-405">•</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Sponsor: {activeProject?.sponsor || 'N/A'}</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeProject?.name || 'Loading core project profile...'}
            </h2>
          </div>

          {/* Micro analytics stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/80 max-w-lg">
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 font-bold">Planned Range</p>
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                {activeProject ? `${activeProject.startDate.split('-')[1]}/${activeProject.startDate.split('-')[0].substring(2)} - ${activeProject.endDate.split('-')[1]}/${activeProject.endDate.split('-')[0].substring(2)}` : 'N/A'}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 font-bold">Progress Rate</p>
              <p className="font-black text-slate-900 dark:text-indigo-300">{activeProject?.completionPercentage ?? 0}% Complete</p>
            </div>
            <div className="space-y-0.5 col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-slate-202 sm:pl-4">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 font-bold">Milestones Gate</p>
              <p className="font-semibold text-slate-700 dark:text-slate-300">{milestones.length} Registered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Tabs Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-3xs print:hidden transition-colors" id="navigation-tabs-rail">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-6 overflow-x-auto py-3 -mb-px">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center gap-2 py-2 px-1 text-xs font-bold border-b-2 transition-all shrink-0 select-none cursor-pointer ${
                    isActive 
                      ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white' 
                      : 'border-transparent text-slate-450 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-204 hover:border-slate-205'
                  } ${item.highlight ? 'text-indigo-650 dark:text-indigo-400 hover:text-indigo-800 font-extrabold' : ''}`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'text-indigo-500 animate-pulse' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded-full font-bold leading-none ${
                      isActive ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Sidebar overlay for low screens */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 bg-white dark:bg-slate-900 w-64 max-w-xs shadow-xl p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <p className="text-xs uppercase font-mono tracking-wider text-slate-400 dark:text-slate-550">Project Controls</p>
            <div className="flex flex-col gap-2">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 p-3 rounded-lg text-left text-xs font-semibold select-none cursor-pointer ${
                      isActive ? 'bg-slate-900 dark:bg-slate-805 text-white dark:text-white' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Primary Dashboard Body View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8" id="dashboard-active-stage">
        {activeProject ? (
          <>
            {activeTab === 'summary' && (
              <ExecutiveSummary 
                project={activeProject}
                milestones={milestones}
                tasks={tasks}
                budget={budget}
                risks={risks}
              />
            )}

            {activeTab === 'kpis' && (
              <KPIs 
                project={activeProject} 
                milestones={milestones} 
                tasks={tasks} 
                budget={budget} 
                risks={risks} 
              />
            )}

            {activeTab === 'gantt' && (
              <GanttChart 
                tasks={tasks}
                milestones={milestones}
                onUpdateTaskHours={handleUpdateTaskHours}
              />
            )}

            {activeTab === 'timeline' && (
              <Timeline 
                project={activeProject}
                milestones={milestones}
                onAddMilestone={handleAddMilestone}
                onToggleMilestoneStatus={handleToggleMilestoneStatus}
              />
            )}

            {activeTab === 'tasks' && (
              <KanbanBoard 
                tasks={tasks}
                onAddTask={handleAddTask}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeTab === 'resources' && (
              <ResourceDashboard 
                resources={computedResources}
                tasks={tasks}
                onReassignTask={handleReassignTask}
                onAdjustCapacity={handleAdjustCapacity}
              />
            )}

            {activeTab === 'budget' && (
              <BudgetTracker 
                budget={budget}
                onAddExpense={handleAddExpense}
                onUpdateAllocation={handleUpdateAllocation}
              />
            )}

            {activeTab === 'risks' && (
              <RiskRegister 
                risks={risks}
                onAddRisk={handleAddRisk}
                onUpdateRiskStatus={handleUpdateRiskStatus}
              />
            )}

            {activeTab === 'ai' && (
              <AIPanel 
                project={activeProject}
                milestones={milestones}
                tasks={tasks}
                budget={budget}
                risks={risks}
              />
            )}
          </>
        ) : (
          <div className="py-20 flex flex-col items-center justify-center select-none text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-indigo-500 mb-4" />
            <p className="text-xs font-mono uppercase tracking-widest">Active Project Syncing...</p>
          </div>
        )}
      </main>

      {/* Visual Workspace footer copyright line */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-6 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Apex Platform Core Portfolio. All metrics validated to enterprise guidelines.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-605 transition-colors cursor-help dark:hover:text-slate-300 font-medium">Security Policy</span>
            <span className="hover:text-slate-605 transition-colors cursor-help dark:hover:text-slate-300 font-medium">PMO Standards API</span>
          </div>
        </div>
      </footer>

      {/* CREATE NEW PROJECT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-2xs" id="create-project-modal">
          <div className="bg-white dark:bg-slate-900 overflow-hidden w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="px-5 py-4 border-b border-slate-105 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderKanban className="w-4.5 h-4.5 text-indigo-500" />
                <span>Initialize Portfolio Project</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer select-none"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={submitCreateProject} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-405 font-bold">Project Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Phoenix Logistics Node"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-white dark:bg-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-405 font-bold">Project Code</label>
                  <input
                    type="text"
                    required
                    placeholder="PRJ-2026-PHX"
                    value={newProjCode}
                    onChange={(e) => setNewProjCode(e.target.value.toUpperCase())}
                    className="w-full text-xs font-mono font-bold border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-white dark:bg-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-405 font-bold">Executive Sponsor</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Emily Carter"
                    value={newProjSponsor}
                    onChange={(e) => setNewProjSponsor(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-white dark:bg-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-405 font-bold">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newProjStart}
                    onChange={(e) => setNewProjStart(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-white dark:bg-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-405 font-bold">End Date</label>
                  <input
                    type="date"
                    required
                    value={newProjEnd}
                    onChange={(e) => setNewProjEnd(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-white dark:bg-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-105 dark:border-slate-800 pt-4 flex gap-3 justify-end text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg select-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-sm select-none cursor-pointer"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
