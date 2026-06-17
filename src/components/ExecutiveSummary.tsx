import React, { useState } from 'react';
import { ProjectInfo, Milestone, Task, BudgetLineItem, ProjectRisk, EVMMetrics } from '../types';
import { 
  Award, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  HelpCircle, 
  Activity, 
  Printer, 
  Sparkles,
  ArrowRight,
  TrendingDown,
  Percent,
  CheckCircle,
  FileSpreadsheet,
  AlertOctagon,
  Scale,
  RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Area, 
  CartesianGrid,
  BarChart,
  Bar,
  ReferenceLine
} from 'recharts';
import SafeChartContainer from './SafeChartContainer';

interface ExecutiveSummaryProps {
  project: ProjectInfo;
  milestones: Milestone[];
  tasks: Task[];
  budget: BudgetLineItem[];
  risks: ProjectRisk[];
}

export default function ExecutiveSummary({ 
  project, 
  milestones, 
  tasks, 
  budget, 
  risks 
}: ExecutiveSummaryProps) {
  const [summaryNarrative, setSummaryNarrative] = useState<string | null>(() => {
    return localStorage.getItem(`apex_pm_summary_narrative_${project.code}`) || null;
  });
  const [loadingNarrative, setLoadingNarrative] = useState(false);
  const [narrativeError, setNarrativeError] = useState<string | null>(null);

  const fetchSummaryNarrative = async () => {
    setLoadingNarrative(true);
    setNarrativeError(null);
    try {
      const res = await fetch('/api/generate-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ project, milestones, tasks, budget, risks })
      });
      if (!res.ok) throw new Error('Failed to reach AI narrative engine.');
      const data = await res.json();
      setSummaryNarrative(data.summary);
      localStorage.setItem(`apex_pm_summary_narrative_${project.code}`, data.summary);
    } catch (err: any) {
      console.error(err);
      setNarrativeError(err.message || 'Unable to construct assessment narrative.');
    } finally {
      setLoadingNarrative(false);
    }
  };

  React.useEffect(() => {
    if (!summaryNarrative && project.code) {
      fetchSummaryNarrative();
    }
  }, [project.code]);
  
  // Custom interactive Weights configuration for Project Health
  const [weightCost, setWeightCost] = useState<number>(30); // 30% weight
  const [weightSchedule, setWeightSchedule] = useState<number>(30); // 30% weight
  const [weightRisks, setWeightRisks] = useState<number>(20); // 20% weight
  const [weightMilestones, setWeightMilestones] = useState<number>(20); // 20% weight

  // Interactive what-if parameter
  const [additionalBufferCost, setAdditionalBufferCost] = useState<number>(0);
  const [simulatedScheduleDelayDays, setSimulatedScheduleDelayDays] = useState<number>(0);

  // Calculate standard Earned Value Management totals
  const bac = budget.reduce((sum, item) => sum + item.allocated, 0); // Budget At Completion
  const ac = budget.reduce((sum, item) => sum + item.spent, 0);       // Actual Cost
  
  // Progress ratio
  const completionPercentageDecimal = project.completionPercentage / 100;
  
  // EV = BAC * progress
  const ev = Math.round(bac * completionPercentageDecimal);

  // PV = Planned Value (time elapsed percentage of budget)
  // Total span from 2026-01-10 to 2026-09-30 is ~263 days.
  // Today's date (represented as June 16, 2026) is day 157 (approx 59.7% of timeline elapsed).
  const pv = Math.round(bac * 0.597);

  // CPI = EV / AC; SPI = EV / PV
  const cpi = ac > 0 ? (ev / ac) : 1;
  const spi = pv > 0 ? (ev / pv) : 1;

  // CV & SV
  const cv = ev - ac;
  const sv = ev - pv;

  // EAC = BAC / CPI
  const eac = cpi > 0 ? Math.round(bac / cpi) : bac;

  // Calculate dynamic health score out of 100
  // Sub-scores
  const costScore = Math.min(100, Math.max(0, Math.round(cpi * 100)));
  const scheduleScore = Math.min(100, Math.max(0, Math.round(spi * 100)));
  
  // Milestone count completed score
  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.status === 'Completed').length;
  const milestonesScore = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 100;

  // Risk exposure score (open critical/high risks penalize score)
  const openCriticalRisks = risks.filter(r => r.status === 'Open' && r.impact === 'High').length;
  const riskPenalty = openCriticalRisks * 15;
  const riskScore = Math.max(0, 100 - riskPenalty);

  // Weighted Average
  const rawSum = (costScore * weightCost) + (scheduleScore * weightSchedule) + (milestonesScore * weightMilestones) + (riskScore * weightRisks);
  const totalWeights = weightCost + weightSchedule + weightMilestones + weightRisks;
  const finalHealthScore = totalWeights > 0 ? Math.round(rawSum / totalWeights) : 85;

  // Render Grade Label
  const getHealthGrade = (score: number) => {
    if (score >= 90) return { grade: 'A', text: 'Exceptional Stability', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900', ring: 'border-emerald-500' };
    if (score >= 80) return { grade: 'B', text: 'Nominal Progress', color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900', ring: 'border-blue-500' };
    if (score >= 70) return { grade: 'C', text: 'Moderate Drift', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900', ring: 'border-amber-500' };
    return { grade: 'D', text: 'At Risk Threshold', color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-250 dark:border-rose-900', ring: 'border-rose-500' };
  };

  const projectGrade = getHealthGrade(finalHealthScore);

  // Create chart data structures for Earned Value Trend
  const evmChartData = [
    { name: 'Phase 1 Init', PV: Math.round(bac * 0.15), EV: Math.round(bac * 0.15), AC: Math.round(bac * 0.12) },
    { name: 'Data Schema', PV: Math.round(bac * 0.40), EV: Math.round(bac * 0.38), AC: Math.round(bac * 0.45) },
    { name: 'Current (Jun)', PV: pv, EV: ev, AC: ac },
    { name: 'Target (Q3)', PV: Math.round(bac * 0.85), EV: ev, AC: ac },
    { name: 'Shutdown (Sep)', PV: bac, EV: ev, AC: ac }
  ];

  // Budget category allocation VS spent chart data
  const budgetChartData = budget.map(b => ({
    category: b.category,
    Allocated: b.allocated,
    Spent: b.spent
  }));

  // Browser level high fidelity page printing function 
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="executive-summary-center">
      {/* Prime Control Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm print:hidden">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" />
            <span>Strategic Program Intelligence & Program Assessment</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time assessment compiled under ANSI/EIA-748 guidelines for program controls stewardship.
          </p>
        </div>

        {/* Print triggering client action */}
        <button
          onClick={handlePrint}
          className="bg-slate-900 hover:bg-slate-850 dark:bg-indigo-650 dark:hover:bg-indigo-600 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer select-none"
        >
          <Printer className="w-4 h-4" />
          <span>Export Blueprint to PDF</span>
        </button>
      </div>

      {/* Dynamic AI Executive Summary Board Brief */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-105 p-6 rounded-xl shadow-xs relative overflow-hidden print:hidden" id="board-ai-summary-card">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between gap-4 border-b border-slate-205 dark:border-slate-800/80 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 dark:text-indigo-400 animate-pulse" />
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Gemini Portfolio Executive Assessment</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Board-ready narrative dynamically derived from register status</p>
            </div>
          </div>
          <button
            onClick={fetchSummaryNarrative}
            disabled={loadingNarrative}
            className="text-[11px] hover:text-indigo-650 dark:hover:text-white text-indigo-600 dark:text-indigo-400 disabled:opacity-45 transition-all flex items-center gap-1.5 font-bold px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-705 rounded-lg shadow-3xs select-none cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingNarrative ? 'animate-spin' : ''}`} />
            <span>Generate narrative</span>
          </button>
        </div>

        {loadingNarrative ? (
          <div className="py-2 space-y-3">
            <div className="h-3 bg-slate-200/60 dark:bg-slate-800 rounded animate-pulse w-3/4" />
            <div className="h-3 bg-slate-200/60 dark:bg-slate-800 rounded animate-pulse w-5/6" />
            <div className="h-3 bg-slate-200/60 dark:bg-slate-800 rounded animate-pulse w-2/3" />
          </div>
        ) : narrativeError ? (
          <p className="text-xs text-rose-605 dark:text-rose-400">{narrativeError}</p>
        ) : summaryNarrative ? (
          <div className="text-slate-650 dark:text-slate-300 space-y-3 leading-relaxed text-xs">
            {summaryNarrative.split('\n\n').map((p, idx) => (
              <p key={idx} className="font-sans leading-relaxed">{p}</p>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-xs text-slate-500 dark:text-slate-410">
            No cached executive narrative. Click "Generate narrative" to compile.
          </div>
        )}
      </div>

      {/* PRINT-ONLY HEADER INFORMATION BLOCK */}
      <div className="hidden print:block p-6 border-b border-slate-400 space-y-2 mb-6">
        <h1 className="text-2xl font-black tracking-tight text-black">OFFICIAL EXECTUTIVE PMO PROGRAM REPORT</h1>
        <p className="text-sm text-slate-600 font-mono">Date: {new Date().toLocaleDateString()} | Project Code: {project.code}</p>
        <div className="grid grid-cols-2 gap-4 text-xs mt-4">
          <div>
            <p className="font-bold">Project Name:</p>
            <p className="text-slate-850">{project.name}</p>
          </div>
          <div>
            <p className="font-bold">Executive Sponsor:</p>
            <p className="text-slate-850">{project.sponsor}</p>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT SPLIT: LEFT STATS, RIGHT GAUGES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dynamic Project Health Index Meter */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">Program Health Score</h4>
                <p className="text-[11px] text-slate-500">Weighted real-time delivery safety index</p>
              </div>
              <span className={`text-[11px] px-2.5 py-0.5 font-bold rounded-full border ${projectGrade.color}`}>
                Grade {projectGrade.grade}
              </span>
            </div>

            {/* Circular Gauge visualization */}
            <div className="flex flex-col items-center justify-center py-6">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* SVG circular track background */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    strokeWidth="10"
                    stroke="rgba(226, 232, 240, 0.4)"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    strokeWidth="10"
                    stroke={finalHealthScore >= 80 ? "#10b981" : finalHealthScore >= 70 ? "#f59e0b" : "#ef4444"}
                    strokeDasharray="377"
                    strokeDashoffset={377 - (377 * finalHealthScore) / 100}
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                {/* Score text Overlay */}
                <div className="absolute text-center">
                  <span className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">{finalHealthScore}</span>
                  <span className="text-xs text-slate-400 block font-mono">/ 100 pts</span>
                </div>
              </div>
              
              <div className="text-center mt-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{projectGrade.text}</span>
              </div>
            </div>
          </div>

          {/* Interactive Weight adjuster tool */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-2 space-y-3 print:hidden">
            <h5 className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5 font-bold">
              <Scale className="w-3.5 h-3.5" />
              <span>Configure Metric Weight Priorities</span>
            </h5>
            
            <div className="space-y-1.5 text-[10px] font-bold">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Cost Efficiency (CPI): {weightCost}%</span>
                <input 
                  type="range" 
                  min="10" 
                  max="50" 
                  value={weightCost} 
                  onChange={e => setWeightCost(Number(e.target.value))} 
                  className="w-24 accent-indigo-500 h-1"
                />
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Schedule Velocity (SPI): {weightSchedule}%</span>
                <input 
                  type="range" 
                  min="10" 
                  max="50" 
                  value={weightSchedule} 
                  onChange={e => setWeightSchedule(Number(e.target.value))} 
                  className="w-24 accent-indigo-500 h-1"
                />
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Milestone Gate Compliance: {weightMilestones}%</span>
                <input 
                  type="range" 
                  min="10" 
                  max="55" 
                  value={weightMilestones} 
                  onChange={e => setWeightMilestones(Number(e.target.value))} 
                  className="w-24 accent-indigo-500 h-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* PV, EV, AC Earned Value Indices status grid */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-slate-400 dark:text-slate-400">Earned Value Key Indicators</h4>
              <p className="text-[11px] text-slate-500">Cumulative budget vs work completion progress valuation</p>
            </div>
            <FileSpreadsheet className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* PV */}
            <div className="bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-left">
              <span className="text-[10px] text-slate-450 dark:text-slate-400 font-bold block uppercase tracking-wider font-mono">Planned Value (PV)</span>
              <p className="text-lg font-black text-slate-800 dark:text-white mt-1">${pv.toLocaleString()}</p>
              <span className="text-[9px] text-slate-400">Schedule baseline</span>
            </div>

            {/* EV */}
            <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 rounded-xl border border-indigo-100 dark:border-indigo-900 text-left">
              <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-bold block uppercase tracking-wider font-mono">Earned Value (EV)</span>
              <p className="text-lg font-black text-indigo-850 dark:text-indigo-200 mt-1">${ev.toLocaleString()}</p>
              <span className="text-[9px] text-indigo-500">Value of completed work</span>
            </div>

            {/* AC */}
            <div className="bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-left">
              <span className="text-[10px] text-slate-455 dark:text-slate-400 font-bold block uppercase tracking-wider font-mono">Actual Cost (AC)</span>
              <p className="text-lg font-black text-slate-800 dark:text-white mt-1">${ac.toLocaleString()}</p>
              <span className="text-[9px] text-slate-400">Committed cash burn</span>
            </div>

            {/* BAC */}
            <div className="bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-left">
              <span className="text-[10px] text-slate-450 dark:text-slate-400 font-bold block uppercase tracking-wider font-mono">Budget (BAC)</span>
              <p className="text-lg font-black text-slate-800 dark:text-white mt-1">${bac.toLocaleString()}</p>
              <span className="text-[9px] text-slate-400">Program allocation</span>
            </div>
          </div>

          {/* Perf indices CPI/SPI visualizer dials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* CPI */}
            <div className="flex items-center gap-3.5 p-3.5 border border-slate-100 dark:border-slate-800 rounded-xl">
              <div className={`p-2.5 rounded-lg ${
                cpi >= 1 
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' 
                  : 'bg-rose-50 text-rose-705 dark:bg-rose-950/40 dark:text-rose-300'
              }`}>
                {cpi >= 1 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Cost Index (CPI)</span>
                <span className="text-base font-black text-slate-800 dark:text-white">{cpi.toFixed(2)}</span>
                <span className={`text-[10px] ml-1.5 font-bold ${cpi >= 1 ? 'text-emerald-600' : 'text-rose-605'}`}>
                  {cpi >= 1 ? 'Under Budget' : 'Over Budget'}
                </span>
              </div>
            </div>

            {/* SPI */}
            <div className="flex items-center gap-3.5 p-3.5 border border-slate-100 dark:border-slate-800 rounded-xl">
              <div className={`p-2.5 rounded-lg ${
                spi >= 1 
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' 
                  : 'bg-rose-50 text-rose-705 dark:bg-rose-950/40 dark:text-rose-300'
              }`}>
                {spi >= 1 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Schedule Index (SPI)</span>
                <span className="text-base font-black text-slate-800 dark:text-white">{spi.toFixed(2)}</span>
                <span className={`text-[10px] ml-1.5 font-bold ${spi >= 1 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {spi >= 1 ? 'Ahead of Schedule' : 'Slipping'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEC 2: TREND ANALYSIS GRAPHS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Earned Value Trend (Line Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-xs space-y-4">
          <div>
            <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-slate-450 dark:text-slate-405">Earned Value Progression</h4>
            <p className="text-[11px] text-slate-500">PV vs EV vs AC historic and forecast tracking profile</p>
          </div>

          <div className="h-56">
            <SafeChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evmChartData}>
                  <defs>
                    <linearGradient id="colorPV" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorEV" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" fontSize={9} />
                  <YAxis fontSize={9} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip />
                  <Area type="monotone" dataKey="PV" name="Planned Value" stroke="#6366f1" fillOpacity={1} fill="url(#colorPV)" strokeWidth={2} />
                  <Area type="monotone" dataKey="EV" name="Earned Value" stroke="#10b981" fillOpacity={1} fill="url(#colorEV)" strokeWidth={2} />
                  <Area type="monotone" dataKey="AC" name="Actual Cost" stroke="#ef4444" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>

        {/* Budget vs Actual allocation split */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-xs space-y-4">
          <div>
            <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-slate-450 dark:text-slate-400">Allocation Split Variance</h4>
            <p className="text-[11px] text-slate-500">Fund allowances contrasted against direct actual ledger write-offs</p>
          </div>

          <div className="h-56">
            <SafeChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="category" fontSize={9} />
                  <YAxis fontSize={9} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip />
                  <Bar dataKey="Allocated" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      </div>

      {/* WHAT-IF SIMULATOR CONSOLE FOR PROGRAM STEERING */}
      <div className="bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl p-5 space-y-4 print:hidden">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-500 animate-pulse" />
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">PMO What-If Forecasting Sandbox</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Simulate drift impacts in personnel costs or client delivery schedule slips to calculate EAC updates.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-xs font-semibold">
          {/* Option A: hardware/software buffer buffer increment */}
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-450 mb-1">Simulated Scope Expansion ($)</label>
            <input
              type="number"
              step="5000"
              min="0"
              max="250000"
              value={additionalBufferCost}
              onChange={(e) => setAdditionalBufferCost(Number(e.target.value))}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs focus:outline-none"
            />
          </div>

          {/* Option B: schedule adjustment delay */}
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-450 mb-1">Simulated Milestone Delay (Days)</label>
            <input
              type="number"
              min="0"
              max="60"
              value={simulatedScheduleDelayDays}
              onChange={(e) => setSimulatedScheduleDelayDays(Number(e.target.value))}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs focus:outline-none"
            />
          </div>

          {/* Simulated stats outcome gauge */}
          <div className="bg-white dark:bg-slate-900 border border-slate-105 p-3 rounded-lg flex flex-col justify-center">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Recalculated Cost (EAC)</span>
            <p className="text-base font-black text-indigo-605 mt-1">
              ${(eac + additionalBufferCost + (simulatedScheduleDelayDays * 750)).toLocaleString()}
            </p>
            <span className="text-[9px] text-slate-400">Original Base EAC: ${eac.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* MILSTONE MILEPOST SUMMARY PANEL */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div>
          <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-slate-450 dark:text-slate-400">Milestone Gate Ledger</h4>
          <p className="text-[11px] text-slate-500">Historical gate verification checklists</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {milestones.map(m => (
            <div key={m.id} className="p-3 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800 transition-all flex items-start gap-2.5">
              <span className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${m.status === 'Completed' ? 'bg-emerald-500' : 'bg-amber-450 animate-pulse'}`} />
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">{m.phase}</span>
                <h5 className="font-bold text-slate-800 dark:text-white leading-tight">{m.title}</h5>
                <p className="text-[10px] text-slate-450 font-medium">Due: {m.dueDate} | Lead: {m.owner}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
