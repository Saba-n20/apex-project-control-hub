import React, { useState } from 'react';
import { ProjectRisk } from '../types';
import { 
  AlertTriangle, 
  PlusCircle, 
  ShieldCheck, 
  HelpCircle, 
  BookmarkCheck,
  User,
  ArrowRight,
  ChevronUp,
  X
} from 'lucide-react';

interface RiskRegisterProps {
  risks: ProjectRisk[];
  onAddRisk: (risk: Omit<ProjectRisk, 'id'>) => void;
  onUpdateRiskStatus: (id: string, status: ProjectRisk['status']) => void;
}

export default function RiskRegister({ 
  risks, 
  onAddRisk, 
  onUpdateRiskStatus 
}: RiskRegisterProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [probability, setProbability] = useState<ProjectRisk['probability']>('Medium');
  const [impact, setImpact] = useState<ProjectRisk['impact']>('Medium');
  const [mitigation, setMitigation] = useState('');
  const [owner, setOwner] = useState('');

  const getScore = (p: ProjectRisk['probability'], i: ProjectRisk['impact']) => {
    const scale = { Low: 1, Medium: 2, High: 3 };
    return scale[p] * scale[i];
  };

  const getSeverityLabel = (score: number) => {
    if (score >= 6) return { text: 'Critical / High Exposure', bg: 'bg-rose-50 border-rose-100 text-rose-700 font-bold', indicator: 'bg-rose-600' };
    if (score >= 3) return { text: 'Medium / Exposure warning', bg: 'bg-amber-50 border-amber-100 text-amber-700', indicator: 'bg-amber-500' };
    return { text: 'Low / Acceptable risk', bg: 'bg-emerald-50 border-emerald-100 text-emerald-700', indicator: 'bg-emerald-500' };
  };

  const handleRiskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !mitigation || !owner) return;

    onAddRisk({
      title,
      description,
      probability,
      impact,
      mitigation,
      owner,
      status: 'Open'
    });

    setTitle('');
    setDescription('');
    setProbability('Medium');
    setImpact('Medium');
    setMitigation('');
    setOwner('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6" id="risks-register-view">
      {/* Portfolio Matrix Summary */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Risk Matrix Assessment</span>
            <h3 className="text-lg font-semibold text-slate-800 mt-1">Project Threat Registry & Mitigation</h3>
            <p className="text-xs text-slate-500 mt-0.5">Continuous exposure calculation based on Probability × Impact multipliers</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-900 text-white hover:bg-slate-800 font-medium rounded-lg text-xs transition-colors shadow-xs"
            id="register-threat-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Register Risk Factor</span>
          </button>
        </div>

        {/* Matrix Visualization Guide */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-rose-50/40 rounded-lg border border-rose-100/50">
            <h5 className="font-bold text-rose-800 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>High Exposure Area (Score 6-9)</span>
            </h5>
            <p className="text-[11px] text-rose-650 mt-1.5 leading-relaxed">
              Active engineering oversight required. Triggers mandatory immediate mitigation review by project steering board.
            </p>
          </div>
          <div className="p-4 bg-amber-50/40 rounded-lg border border-amber-100/50">
            <h5 className="font-bold text-amber-800 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Medium Risk Warning (Score 3-4)</span>
            </h5>
            <p className="text-[11px] text-amber-650 mt-1.5 leading-relaxed">
              Monitored by phase leads. Mitigating buffers should be established with operational redundancies pre-drafted.
            </p>
          </div>
          <div className="p-4 bg-emerald-50/40 rounded-lg border border-emerald-100/50">
            <h5 className="font-bold text-emerald-800 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Low Level Threat (Score 1-2)</span>
            </h5>
            <p className="text-[11px] text-emerald-650 mt-1.5 leading-relaxed">
              Standard operations acceptable. Self-healing buffers are sufficient for transient delivery friction.
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic adding form Modal */}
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
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Register Project Risk</span>
            </h4>
            <form onSubmit={handleRiskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Risk Threat Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Database scale bottlenecks"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Impact Event Description</label>
                <textarea
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What happens if this trigger materializes in live quarters?"
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 resize-none animate-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Probability Rating</label>
                  <select
                    value={probability}
                    onChange={e => setProbability(e.target.value as ProjectRisk['probability'])}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Impact Multipier</label>
                  <select
                    value={impact}
                    onChange={e => setImpact(e.target.value as ProjectRisk['impact'])}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Mitigation Strategy Playbook</label>
                <input
                  type="text"
                  required
                  value={mitigation}
                  onChange={e => setMitigation(e.target.value)}
                  placeholder="Redundant API hosts or scale tests planned?"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Risk Owner Account</label>
                <input
                  type="text"
                  required
                  value={owner}
                  onChange={e => setOwner(e.target.value)}
                  placeholder="Lead Staff Name"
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
                  Register Fact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid of active recorded Threats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {risks.map(risk => {
          const score = getScore(risk.probability, risk.impact);
          const meta = getSeverityLabel(score);
          return (
            <div 
              key={risk.id} 
              className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              id={`risk-card-${risk.id}`}
            >
              <div className="space-y-3">
                {/* Header info */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">{risk.id}</span>
                    <h4 className="text-xs font-bold text-slate-800 leading-snug mt-0.5">{risk.title}</h4>
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border leading-none ${meta.bg}`}>
                    Score {score}
                  </span>
                </div>

                {/* Description */}
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                  {risk.description}
                </p>

                {/* Mitigation strategies box */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">Mitigation Guideline</span>
                  <p className="text-[11px] text-slate-650 mt-1 leading-relaxed font-semibold">
                    {risk.mitigation}
                  </p>
                </div>
              </div>

              {/* Card Footer Details */}
              <div className="mt-4 pt-3.5 border-t border-slate-55 flex flex-wrap gap-2 items-center justify-between text-xs font-sans">
                <div className="flex items-center gap-1 text-slate-600 font-semibold" title={`Threat assigned: ${risk.owner}`}>
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{risk.owner}</span>
                </div>
                
                {/* Threat Action buttons */}
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold flex items-center gap-1 ${
                    risk.status === 'Open' ? 'text-amber-600' : risk.status === 'Mitigated' ? 'text-emerald-700' : 'text-slate-450'
                  }`}>
                    {risk.status === 'Open' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                    {risk.status === 'Mitigated' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />}
                    <span className="font-semibold uppercase tracking-wider text-[9px]">{risk.status}</span>
                  </span>

                  <select
                    value={risk.status}
                    onChange={e => onUpdateRiskStatus(risk.id, e.target.value as ProjectRisk['status'])}
                    className="bg-slate-50 font-semibold border border-slate-200 rounded px-1.5 py-1 text-[10px] focus:outline-none"
                  >
                    <option value="Open">Set Open</option>
                    <option value="Mitigated">Set Mitigated</option>
                    <option value="Closed">Set Closed</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
