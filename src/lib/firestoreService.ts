import { 
  ProjectInfo, 
  Milestone, 
  Task, 
  BudgetLineItem, 
  ProjectRisk, 
  ResourceAllocation 
} from '../types';

export interface ProjectWithId extends ProjectInfo {
  id: string;
  ownerId?: string;
}

// Ensure unique random IDs for mock data
export const generateId = () => Math.random().toString(36).substring(2, 11);

// Mock helper
function getMockProjects(): ProjectWithId[] {
  const projs = localStorage.getItem('apex_pm_projects');
  return projs ? JSON.parse(projs) : [];
}

type Listener<T> = (data: T) => void;

interface Subscription<T> {
  id: string;
  projectId?: string;
  userId?: string;
  callback: Listener<T>;
}

let projectSubs: Subscription<ProjectWithId[]>[] = [];
let milestoneSubs: Subscription<Milestone[]>[] = [];
let taskSubs: Subscription<Task[]>[] = [];
let budgetSubs: Subscription<BudgetLineItem[]>[] = [];
let riskSubs: Subscription<ProjectRisk[]>[] = [];
let resourceSubs: Subscription<ResourceAllocation[]>[] = [];

const generateSubId = () => Math.random().toString(36).substring(2, 11);

// Notify helpers
function notifyProjects(userId: string) {
  const list = getMockProjects().filter(p => p.ownerId === userId);
  projectSubs.forEach(s => {
    if (s.userId === userId) s.callback(list);
  });
}

function notifyMilestones(projectId: string) {
  const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  milestoneSubs.forEach(s => {
    if (s.projectId === projectId) s.callback(list);
  });
}

function notifyTasks(projectId: string) {
  const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  taskSubs.forEach(s => {
    if (s.projectId === projectId) s.callback(list);
  });
}

function notifyBudget(projectId: string) {
  const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  budgetSubs.forEach(s => {
    if (s.projectId === projectId) s.callback(list);
  });
}

function notifyRisks(projectId: string) {
  const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  riskSubs.forEach(s => {
    if (s.projectId === projectId) s.callback(list);
  });
}

function notifyResources(projectId: string) {
  const saved = localStorage.getItem(`apex_pm_resources_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  resourceSubs.forEach(s => {
    if (s.projectId === projectId) s.callback(list);
  });
}

// Helper to seed standard initial project data
export async function seedProjectData(userId: string, projectId: string, initialData: {
  project: ProjectInfo;
  milestones: Milestone[];
  tasks: Task[];
  budget: BudgetLineItem[];
  risks: ProjectRisk[];
  resources: ResourceAllocation[];
}) {
  const defaultProj: ProjectWithId = { ...initialData.project, id: projectId, ownerId: userId } as any;
  const projs = getMockProjects();
  if (!projs.find(p => p.id === projectId)) {
    projs.push(defaultProj);
    localStorage.setItem('apex_pm_projects', JSON.stringify(projs));
    localStorage.setItem(`apex_pm_milestones_${projectId}`, JSON.stringify(initialData.milestones));
    localStorage.setItem(`apex_pm_tasks_${projectId}`, JSON.stringify(initialData.tasks));
    localStorage.setItem(`apex_pm_budget_${projectId}`, JSON.stringify(initialData.budget));
    localStorage.setItem(`apex_pm_risks_${projectId}`, JSON.stringify(initialData.risks));
    localStorage.setItem(`apex_pm_resources_${projectId}`, JSON.stringify(initialData.resources));
    
    // Notify local subscribers
    notifyProjects(userId);
    notifyMilestones(projectId);
    notifyTasks(projectId);
    notifyBudget(projectId);
    notifyRisks(projectId);
    notifyResources(projectId);
  }
}

// Real-time project list listener
export function subscribeProjects(userId: string, callback: (projects: ProjectWithId[]) => void) {
  const subId = generateSubId();
  projectSubs.push({ id: subId, userId, callback });
  
  // Initial callback
  const list = getMockProjects().filter(p => p.ownerId === userId);
  callback(list);

  // Polling fallback to keep layout updated across any interactions
  const interval = setInterval(() => {
    const fresh = getMockProjects().filter(p => p.ownerId === userId);
    callback(fresh);
  }, 2000);

  return () => {
    projectSubs = projectSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// Subscribe to milestones
export function subscribeMilestones(projectId: string, callback: (milestones: Milestone[]) => void) {
  const subId = generateSubId();
  milestoneSubs.push({ id: subId, projectId, callback });

  const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
  callback(saved ? JSON.parse(saved) : []);

  const interval = setInterval(() => {
    const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
    callback(saved ? JSON.parse(saved) : []);
  }, 2000);

  return () => {
    milestoneSubs = milestoneSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// Subscribe to tasks
export function subscribeTasks(projectId: string, callback: (tasks: Task[]) => void) {
  const subId = generateSubId();
  taskSubs.push({ id: subId, projectId, callback });

  const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
  callback(saved ? JSON.parse(saved) : []);

  const interval = setInterval(() => {
    const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
    callback(saved ? JSON.parse(saved) : []);
  }, 2000);

  return () => {
    taskSubs = taskSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// Subscribe to budget items
export function subscribeBudget(projectId: string, callback: (budget: BudgetLineItem[]) => void) {
  const subId = generateSubId();
  budgetSubs.push({ id: subId, projectId, callback });

  const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
  callback(saved ? JSON.parse(saved) : []);

  const interval = setInterval(() => {
    const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
    callback(saved ? JSON.parse(saved) : []);
  }, 2000);

  return () => {
    budgetSubs = budgetSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// Subscribe to risks
export function subscribeRisks(projectId: string, callback: (risks: ProjectRisk[]) => void) {
  const subId = generateSubId();
  riskSubs.push({ id: subId, projectId, callback });

  const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
  callback(saved ? JSON.parse(saved) : []);

  const interval = setInterval(() => {
    const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
    callback(saved ? JSON.parse(saved) : []);
  }, 2000);

  return () => {
    riskSubs = riskSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// Subscribe to resources
export function subscribeResources(projectId: string, callback: (resources: ResourceAllocation[]) => void) {
  const subId = generateSubId();
  resourceSubs.push({ id: subId, projectId, callback });

  const saved = localStorage.getItem(`apex_pm_resources_${projectId}`);
  callback(saved ? JSON.parse(saved) : []);

  const interval = setInterval(() => {
    const saved = localStorage.getItem(`apex_pm_resources_${projectId}`);
    callback(saved ? JSON.parse(saved) : []);
  }, 2000);

  return () => {
    resourceSubs = resourceSubs.filter(s => s.id !== subId);
    clearInterval(interval);
  };
}

// WRITE MUTATORS

// Create Project
export async function createProjectRecord(userId: string, name: string, code: string, sponsor: string, startDate: string, endDate: string) {
  const newProj: Omit<ProjectInfo, 'id'> = {
    name,
    code,
    sponsor,
    startDate,
    endDate,
    overallStatus: 'Planning',
    completionPercentage: 0
  };

  const generatedProjId = `prj_${generateId()}_${userId}`;

  const record: ProjectWithId = { ...newProj, id: generatedProjId, ownerId: userId } as any;
  const projs = getMockProjects();
  projs.push(record);
  localStorage.setItem('apex_pm_projects', JSON.stringify(projs));

  // Seed subcollections locally
  localStorage.setItem(`apex_pm_milestones_${generatedProjId}`, JSON.stringify([]));
  localStorage.setItem(`apex_pm_tasks_${generatedProjId}`, JSON.stringify([]));
  localStorage.setItem(`apex_pm_budget_${generatedProjId}`, JSON.stringify([
    { id: 'b1', category: 'Labor', allocated: 100000, spent: 0, forecasted: 100000, notes: 'FTE capacity provision' },
    { id: 'b2', category: 'Software', allocated: 10000, spent: 0, forecasted: 10000, notes: 'Dev tools & cloud SaaS' }
  ]));
  localStorage.setItem(`apex_pm_risks_${generatedProjId}`, JSON.stringify([]));
  localStorage.setItem(`apex_pm_resources_${generatedProjId}`, JSON.stringify([
    { id: 'res1', name: 'Devin Zhao', role: 'Lead Systems Architect', allocatedHours: 0, maxCapacity: 160, avatarSeed: 'devin' },
    { id: 'res2', name: 'Sarah Vance', role: 'Database Engineer', allocatedHours: 0, maxCapacity: 160, avatarSeed: 'sarah' }
  ]));

  notifyProjects(userId);
  return generatedProjId;
}

// Update Project (e.g. completion percentage, status)
export async function updateProjectRecord(projectId: string, updates: Partial<ProjectInfo>) {
  const projs = getMockProjects();
  const updated = projs.map(p => p.id === projectId ? { ...p, ...updates } : p);
  localStorage.setItem('apex_pm_projects', JSON.stringify(updated));
  
  // Find project owner to notify
  const target = projs.find(p => p.id === projectId);
  if (target && target.ownerId) {
    notifyProjects(target.ownerId);
  }
}

// Add Milestone
export async function addMilestoneRecord(projectId: string, m: Omit<Milestone, 'id'>) {
  const newId = generateId();
  const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  list.push({ ...m, id: newId });
  localStorage.setItem(`apex_pm_milestones_${projectId}`, JSON.stringify(list));
  notifyMilestones(projectId);
}

// Update Milestone
export async function updateMilestoneRecord(projectId: string, milestoneId: string, updates: Partial<Milestone>) {
  const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const updated = list.map((item: any) => item.id === milestoneId ? { ...item, ...updates } : item);
  localStorage.setItem(`apex_pm_milestones_${projectId}`, JSON.stringify(updated));
  notifyMilestones(projectId);
}

// Delete Milestone
export async function deleteMilestoneRecord(projectId: string, milestoneId: string) {
  const saved = localStorage.getItem(`apex_pm_milestones_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const filtered = list.filter((item: any) => item.id !== milestoneId);
  localStorage.setItem(`apex_pm_milestones_${projectId}`, JSON.stringify(filtered));
  notifyMilestones(projectId);
}

// Add Task
export async function addTaskRecord(projectId: string, t: Omit<Task, 'id'>) {
  const newId = generateId();
  const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  list.push({ ...t, id: newId });
  localStorage.setItem(`apex_pm_tasks_${projectId}`, JSON.stringify(list));
  notifyTasks(projectId);
}

// Update Task
export async function updateTaskRecord(projectId: string, taskId: string, updates: Partial<Task>) {
  const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const updated = list.map((item: any) => item.id === taskId ? { ...item, ...updates } : item);
  localStorage.setItem(`apex_pm_tasks_${projectId}`, JSON.stringify(updated));
  notifyTasks(projectId);
}

// Delete Task
export async function deleteTaskRecord(projectId: string, taskId: string) {
  const saved = localStorage.getItem(`apex_pm_tasks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const filtered = list.filter((item: any) => item.id !== taskId);
  localStorage.setItem(`apex_pm_tasks_${projectId}`, JSON.stringify(filtered));
  notifyTasks(projectId);
}

// Add Risk
export async function addRiskRecord(projectId: string, r: Omit<ProjectRisk, 'id'>) {
  const newId = generateId();
  const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  list.push({ ...r, id: newId });
  localStorage.setItem(`apex_pm_risks_${projectId}`, JSON.stringify(list));
  notifyRisks(projectId);
}

// Update Risk
export async function updateRiskRecord(projectId: string, riskId: string, updates: Partial<ProjectRisk>) {
  const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const updated = list.map((item: any) => item.id === riskId ? { ...item, ...updates } : item);
  localStorage.setItem(`apex_pm_risks_${projectId}`, JSON.stringify(updated));
  notifyRisks(projectId);
}

// Delete Risk
export async function deleteRiskRecord(projectId: string, riskId: string) {
  const saved = localStorage.getItem(`apex_pm_risks_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const filtered = list.filter((item: any) => item.id !== riskId);
  localStorage.setItem(`apex_pm_risks_${projectId}`, JSON.stringify(filtered));
  notifyRisks(projectId);
}

// Add Budget Item
export async function addBudgetRecord(projectId: string, b: Omit<BudgetLineItem, 'id'>) {
  const newId = generateId();
  const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  list.push({ ...b, id: newId });
  localStorage.setItem(`apex_pm_budget_${projectId}`, JSON.stringify(list));
  notifyBudget(projectId);
}

// Update Budget Item
export async function updateBudgetRecord(projectId: string, budgetId: string, updates: Partial<BudgetLineItem>) {
  const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const updated = list.map((item: any) => item.id === budgetId ? { ...item, ...updates } : item);
  localStorage.setItem(`apex_pm_budget_${projectId}`, JSON.stringify(updated));
  notifyBudget(projectId);
}

// Delete Budget Item
export async function deleteBudgetRecord(projectId: string, budgetId: string) {
  const saved = localStorage.getItem(`apex_pm_budget_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const filtered = list.filter((item: any) => item.id !== budgetId);
  localStorage.setItem(`apex_pm_budget_${projectId}`, JSON.stringify(filtered));
  notifyBudget(projectId);
}

// Add Resource
export async function addResourceRecord(projectId: string, res: Omit<ResourceAllocation, 'id'>) {
  const newId = generateId();
  const saved = localStorage.getItem(`apex_pm_resources_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  list.push({ ...res, id: newId });
  localStorage.setItem(`apex_pm_resources_${projectId}`, JSON.stringify(list));
  notifyResources(projectId);
}

// Update Resource
export async function updateResourceRecord(projectId: string, resourceId: string, updates: Partial<ResourceAllocation>) {
  const saved = localStorage.getItem(`apex_pm_resources_${projectId}`);
  const list = saved ? JSON.parse(saved) : [];
  const updated = list.map((item: any) => item.id === resourceId ? { ...item, ...updates } : item);
  localStorage.setItem(`apex_pm_resources_${projectId}`, JSON.stringify(updated));
  notifyResources(projectId);
}
