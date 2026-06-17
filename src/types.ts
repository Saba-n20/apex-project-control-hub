export type ProjectStatus = 'Planning' | 'Active' | 'On Track' | 'At Risk' | 'Critical' | 'Completed';

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  completedDate?: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Delayed';
  phase: string;
  owner: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  status: 'Backlog' | 'In Progress' | 'In Review' | 'Done';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  estimatedHours: number;
  actualHours: number;
}

export interface BudgetLineItem {
  id: string;
  category: 'Labor' | 'Software' | 'Hardware' | 'Consulting' | 'Travel' | 'Contingency';
  allocated: number;
  spent: number;
  forecasted: number;
  notes?: string;
}

export interface ProjectRisk {
  id: string;
  title: string;
  description: string;
  probability: 'Low' | 'Medium' | 'High'; // 1, 2, 3 scale
  impact: 'Low' | 'Medium' | 'High'; // 1, 2, 3 scale
  mitigation: string;
  owner: string;
  status: 'Open' | 'Mitigated' | 'Closed';
}

export interface ResourceAllocation {
  id: string;
  name: string;
  role: string;
  allocatedHours: number;
  maxCapacity: number;
  avatarSeed: string;
}

export interface EVMMetrics {
  plannedValue: number;      // PV
  earnedValue: number;       // EV
  actualCost: number;        // AC
  costVariance: number;      // CV = EV - AC
  scheduleVariance: number;  // SV = EV - PV
  cpi: number;              // CPI = EV / AC
  spi: number;              // SPI = EV / PV
  bac: number;              // BAC (Budget at Completion)
  eac: number;              // EAC (Estimate at Completion)
}

export interface ProjectInfo {
  name: string;
  code: string;
  sponsor: string;
  startDate: string;
  endDate: string;
  overallStatus: ProjectStatus;
  completionPercentage: number;
}

export interface AIAnalysisResult {
  healthGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  summary: string;
  criticalRisks: string[];
  recommendations: string[];
  lastUpdated: string;
}
