import { ProjectInfo, Milestone, Task, BudgetLineItem, ProjectRisk, ResourceAllocation } from '../types';

export const initialProject: ProjectInfo = {
  name: "Apex Platform Core Modernization",
  code: "PRJ-2026-APEX",
  sponsor: "Clara Vance, VP of Product Engineering",
  startDate: "2026-01-10",
  endDate: "2026-09-30",
  overallStatus: "On Track",
  completionPercentage: 68
};

export const initialMilestones: Milestone[] = [
  {
    id: "m1",
    title: "Phase 1 Architecture Approval",
    dueDate: "2026-02-15",
    completedDate: "2026-02-12",
    status: "Completed",
    phase: "Inception",
    owner: "Devin Zhao"
  },
  {
    id: "m2",
    title: "Data Modernization Schema Pilot",
    dueDate: "2026-04-10",
    completedDate: "2026-04-15",
    status: "Completed",
    phase: "Design & Sync",
    owner: "Sarah Vance"
  },
  {
    id: "m3",
    title: "Beta Environment Integration",
    dueDate: "2026-06-30",
    status: "In Progress",
    phase: "Execution",
    owner: "Marcus Brody"
  },
  {
    id: "m4",
    title: "Security & Penetration Audit",
    dueDate: "2026-08-15",
    status: "Pending",
    phase: "Verification",
    owner: "Aria Thorne"
  },
  {
    id: "m5",
    title: "Production Safe-Rollout Phase A",
    dueDate: "2026-09-15",
    status: "Pending",
    phase: "Verification",
    owner: "Marcus Brody"
  },
  {
    id: "m6",
    title: "Post-Production Review & Transition",
    dueDate: "2026-09-30",
    status: "Pending",
    phase: "Shutdown",
    owner: "Devin Zhao"
  }
];

export const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Define DB partition keys for 2026 volume",
    description: "Prepare and analyze scale partitioned database tables to prevent performance drift in live databases.",
    assignedTo: "Sarah Vance",
    status: "Done",
    priority: "High",
    dueDate: "2026-04-05",
    estimatedHours: 24,
    actualHours: 28
  },
  {
    id: "t2",
    title: "Setup Kubernetes sandbox namespaces",
    description: "Deploy target microservices within restricted isolation namespaces to test network policies.",
    assignedTo: "Marcus Brody",
    status: "Done",
    priority: "Medium",
    dueDate: "2026-05-12",
    estimatedHours: 16,
    actualHours: 12
  },
  {
    id: "t3",
    title: "Configure OAuth2 token exchange policies",
    description: "Write backend routing handlers to enforce custom JWT scopes across server requests.",
    assignedTo: "Devin Zhao",
    status: "In Progress",
    priority: "Critical",
    dueDate: "2026-06-25",
    estimatedHours: 40,
    actualHours: 32
  },
  {
    id: "t4",
    title: "Write baseline benchmark scripts for load test",
    description: "Build custom Locust scripts to benchmark network throughput across simulated users.",
    assignedTo: "Aria Thorne",
    status: "In Progress",
    priority: "Medium",
    dueDate: "2026-06-28",
    estimatedHours: 30,
    actualHours: 15
  },
  {
    id: "t5",
    title: "Review encryption-at-rest keys for client profiles",
    description: "Finalize server-side key management strategies using KMS for core databases.",
    assignedTo: "Devin Zhao",
    status: "In Review",
    priority: "High",
    dueDate: "2026-06-20",
    estimatedHours: 20,
    actualHours: 22
  },
  {
    id: "t6",
    title: "Draft micro-frontend shell components",
    description: "Initialize Vite monorepo for modules and register dynamic asset endpoints.",
    assignedTo: "Kenji Sato",
    status: "Backlog",
    priority: "Low",
    dueDate: "2026-07-20",
    estimatedHours: 45,
    actualHours: 0
  },
  {
    id: "t7",
    title: "Draft Disaster Recovery runbooks",
    description: "Define multi-region replication failover playbook and document failback mechanics.",
    assignedTo: "Aria Thorne",
    status: "Backlog",
    priority: "High",
    dueDate: "2026-08-01",
    estimatedHours: 25,
    actualHours: 0
  }
];

export const initialBudget: BudgetLineItem[] = [
  {
    id: "b1",
    category: "Labor",
    allocated: 450000,
    spent: 320000,
    forecasted: 440000,
    notes: "Core development, QA engineers, design consultants."
  },
  {
    id: "b2",
    category: "Software",
    allocated: 65000,
    spent: 58000,
    forecasted: 65000,
    notes: "Cloud infrastructure licenses, CI/CD tool SaaS, monitoring tools."
  },
  {
    id: "b3",
    category: "Hardware",
    allocated: 40000,
    spent: 38500,
    forecasted: 40000,
    notes: "Specialized secure testing keys, integration devices."
  },
  {
    id: "b4",
    category: "Consulting",
    allocated: 120000,
    spent: 98000,
    forecasted: 115000,
    notes: "External visual audit teams and compliance validation."
  },
  {
    id: "b5",
    category: "Contingency",
    allocated: 50000,
    spent: 12000,
    forecasted: 35000,
    notes: "Postponed scope buffer reserves."
  }
];

export const initialRisks: ProjectRisk[] = [
  {
    id: "r1",
    title: "Latency degradation on data modern schema",
    description: "Heavily partitioned customer profiles could show throughput bottlenecks during replication testing.",
    probability: "High",
    impact: "High",
    mitigation: "Pre-compile custom indices, partition database tables by regional shards, and implement caching.",
    owner: "Sarah Vance",
    status: "Open"
  },
  {
    id: "r2",
    title: "Third-Party IAM API stability limits",
    description: "The authentication provider scheduled for the beta gate has announced a deprecation path for old headers.",
    probability: "Medium",
    impact: "High",
    mitigation: "Establish a proxy gateway that can translate custom endpoints to native OAuth2 headers.",
    owner: "Devin Zhao",
    status: "Mitigated"
  },
  {
    id: "r3",
    title: "Developer resources crunch on frontend",
    description: "Vite monorepo creation tasks could slide. Team members are split on support for migration tasks.",
    probability: "Low",
    impact: "Medium",
    mitigation: "Onboard dedicated visual engineers or pull engineer Kenji Sato early into UI design tracks.",
    owner: "Marcus Brody",
    status: "Open"
  }
];

export const initialResources: ResourceAllocation[] = [
  {
    id: "res1",
    name: "Devin Zhao",
    role: "Lead Systems Architect",
    allocatedHours: 120,
    maxCapacity: 160,
    avatarSeed: "devin"
  },
  {
    id: "res2",
    name: "Sarah Vance",
    role: "Database Engineer",
    allocatedHours: 110,
    maxCapacity: 160,
    avatarSeed: "sarah"
  },
  {
    id: "res3",
    name: "Marcus Brody",
    role: "DevOps & Cloud Engineer",
    allocatedHours: 175, // Overloaded! (> Capacity)
    maxCapacity: 160,
    avatarSeed: "marcus"
  },
  {
    id: "res4",
    name: "Aria Thorne",
    role: "Cybersecurity Analyst",
    allocatedHours: 95,
    maxCapacity: 120,
    avatarSeed: "aria"
  },
  {
    id: "res5",
    name: "Kenji Sato",
    role: "Frontend Engineer",
    allocatedHours: 45,
    maxCapacity: 160,
    avatarSeed: "kenji"
  }
];

