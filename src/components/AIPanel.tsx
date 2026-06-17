import React, { useState } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  ShieldAlert, 
  CheckCircle, 
  AlertCircle, 
  GraduationCap,
  ListTodo,
  TrendingDown,
  Activity
} from 'lucide-react';
import { ProjectInfo, Milestone, Task, BudgetLineItem, ProjectRisk, AIAnalysisResult } from '../types';

interface AIPanelProps {
  project: ProjectInfo;
  milestones: Milestone[];
  tasks: Task[];
  budget: BudgetLineItem[];
  risks: ProjectRisk[];
}

export default function AIPanel({ project, milestones, tasks, budget, risks }: AIPanelProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(() => {
    const saved = localStorage.getItem('apex_pm_ai_analysis');
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState<string | null>(null);

  const triggerAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/analyze-project', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ project, milestones, tasks, budget, risks })
      });

      if (!response.ok) {
        throw new Error('Analysis server response was not successful');
      }

      const result: AIAnalysisResult = await response.json();
      setAnalysis(result);
      localStorage.setItem('apex_pm_ai_analysis', JSON.stringify(result));
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failure validating project status with Gemini API.');
    } finally {
      setLoading(false);
    }
  };

  const getGradeBadgeColor = (grade: AIAnalysisResult['healthGrade']) => {
    switch (grade) {
      case 'A':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'B':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'C':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'D':
      case 'F':
      default:
        return 'bg-rose-50 text-rose-800 border-rose-250';
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-xl p-6 border border-slate-900 shadow-xl space-y-6" id="ai-assistant-panel">
      {/* Header section with Trigger */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold">Gemini Portfolio Advisor</span>
          </div>
          <h3 className="text-lg font-bold mt-1 text-white">AI Strategy Co-Pilot & Health Grade</h3>
          <p className="text-xs text-slate-400">Continuous portfolio analysis using real-time budget, risk, and task registers</p>
        </div>

        <button
          onClick={triggerAnalysis}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-605 text-white hover:bg-indigo-500 rounded-lg text-xs font-semibold select-none disabled:opacity-40 transition-colors bg-indigo-600 cursor-pointer"
          id="trigger-ai-analysis-btn"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{analysis ? 'Re-Analyze Portfolio' : 'Generate Strategic Blueprint'}</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-950/40 p-4 rounded-xl border border-rose-900/50 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-450" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 py-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin" />
            <Activity className="w-6 h-6 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-slate-100 select-none">Ingesting Project Matrices...</h5>
            <p className="text-[11px] text-slate-400 max-w-sm">Generating target recommendations, forecasting budget lines, and modeling risk exposure scores.</p>
          </div>
        </div>
      ) : analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Health index card */}
          <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-900 flex flex-col justify-between">
            <div className="text-center py-4">
              <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Operational Health Index</span>
              <div className="mt-4 flex items-center justify-center">
                <div className={`w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center shadow-lg ${getGradeBadgeColor(analysis.healthGrade)}`}>
                  <span className="text-4xl font-extrabold tracking-tight">{analysis.healthGrade}</span>
                  <span className="text-[9px] font-mono uppercase tracking-wide opacity-80 mt-0.5">Rating</span>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-800/80 pt-4 text-center">
              <span className="text-[10px] text-slate-400 font-mono">
                Model: Gemini 3.5 Flash
              </span>
              <p className="text-[10px] text-slate-500 mt-1">
                Last calculated: {analysis.lastUpdated ? new Date(analysis.lastUpdated).toLocaleTimeString() : 'Current turn'}
              </p>
            </div>
          </div>

          {/* Analytical summary card */}
          <div className="lg:col-span-2 space-y-5">
            {/* Executive overview */}
            <div className="bg-slate-900/30 p-5 rounded-xl border border-slate-900/60">
              <h4 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Strategic Health Brief</h4>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {analysis.summary}
              </p>
            </div>

            {/* Critical Risks identified by LLM */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-905 p-5 rounded-xl border border-slate-900/60 bg-slate-900/20">
                <h5 className="text-[11px] font-mono font-bold tracking-wider text-rose-450 uppercase flex items-center gap-1.5 mb-3">
                  <ShieldAlert className="w-4 h-4 text-rose-505" />
                  <span>Key Threat Hotspots</span>
                </h5>
                <ul className="space-y-2 text-xs text-slate-350">
                  {analysis.criticalRisks.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-rose-500 font-bold select-none mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prescriptive recommendations */}
              <div className="bg-slate-905 p-5 rounded-xl border border-slate-900/60 bg-slate-900/20">
                <h5 className="text-[11px] font-mono font-bold tracking-wider text-emerald-450 uppercase flex items-center gap-1.5 mb-3">
                  <ListTodo className="w-4 h-4 text-emerald-505" />
                  <span>Tactical Directives</span>
                </h5>
                <ul className="space-y-2 text-xs text-slate-350">
                  {analysis.recommendations.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold select-none mt-0.5">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-dashed border-slate-900 rounded-xl p-8 text-center flex flex-col items-center justify-center">
          <Activity className="w-8 h-8 text-indigo-400/40 mb-3" />
          <h4 className="text-xs font-semibold text-slate-250 select-none">No active analysis on cache</h4>
          <p className="text-[11px] text-slate-400 max-w-sm mt-1">
            Analyze current status, task boards, active risk exposures, and budget trajectories via Gemini strategic modeling tool.
          </p>
        </div>
      )}
    </div>
  );
}
