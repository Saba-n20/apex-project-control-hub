import React, { useState } from 'react';
import { BudgetLineItem } from '../types';
import { 
  DollarSign, 
  PlusCircle, 
  TrendingUp, 
  Briefcase, 
  AlertOctagon, 
  ShieldAlert,
  ArrowUpRight,
  X
} from 'lucide-react';

interface BudgetTrackerProps {
  budget: BudgetLineItem[];
  onAddExpense: (category: BudgetLineItem['category'], amount: number, note?: string) => void;
  onUpdateAllocation: (id: string, newAllocated: number) => void;
}

export default function BudgetTracker({ 
  budget, 
  onAddExpense, 
  onUpdateAllocation 
}: BudgetTrackerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [category, setCategory] = useState<BudgetLineItem['category']>('Labor');
  const [amount, setAmount] = useState('15000');
  const [note, setNote] = useState('');

  // Editable allocating
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddExpense(category, parsedAmount, note);
    setAmount('15000');
    setNote('');
    setShowAddForm(false);
  };

  const startEditing = (item: BudgetLineItem) => {
    setEditingId(item.id);
    setEditingValue(item.allocated.toString());
  };

  const saveAllocation = (id: string) => {
    const parsedVal = Number(editingValue);
    if (!isNaN(parsedVal) && parsedVal >= 0) {
      onUpdateAllocation(id, parsedVal);
    }
    setEditingId(null);
  };

  const totalAllocated = budget.reduce((sum, b) => sum + b.allocated, 0);
  const totalSpent = budget.reduce((sum, b) => sum + b.spent, 0);
  const totalForecasted = budget.reduce((sum, b) => sum + b.forecasted, 0);
  
  const runwayRemains = totalAllocated - totalSpent;
  const healthRatio = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  return (
    <div className="space-y-6" id="budget-tracking-view">
      {/* Portfolio Financial Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="budget-summary-panel">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Portfolio Capitalized allocation</span>
            <div className="flex items-baseline gap-1 mt-1">
              <h3 className="text-2xl font-bold text-slate-800">${totalAllocated.toLocaleString()}</h3>
              <span className="text-xs text-slate-450 font-medium">USD</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Adjustable via table allocation inputs</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Actual Expenditure YTD</span>
            <div className="flex items-baseline gap-1 mt-1">
              <h3 className="text-2xl font-bold text-slate-800">${totalSpent.toLocaleString()}</h3>
              <span className="text-xs text-slate-450 font-medium">({healthRatio.toFixed(1)}% burn)</span>
            </div>
          </div>
          {/* Micro indicator */}
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                healthRatio > 90 ? 'bg-rose-500' : healthRatio > 75 ? 'bg-amber-450' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(healthRatio, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Available Capital Runway</span>
            <div className="flex items-baseline gap-1 mt-1">
              <h3 className={`text-2xl font-bold ${runwayRemains < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                ${runwayRemains.toLocaleString()}
              </h3>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${runwayRemains < 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className="text-[11px] font-medium text-slate-600">
              {runwayRemains < 0 ? 'Financial Run Exceeded' : 'Runway safe'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Budget Grid with Cost Adjustments */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Operational Cost Categories Ledger</h4>
            <p className="text-xs text-slate-500 mt-0.5">Dual forecasts versus live balance and actual commitments YTD</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-905 text-white border border-slate-900 font-medium rounded-lg text-xs hover:bg-slate-800 transition-colors self-start sm:self-auto"
            id="register-expense-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Record Allocation Spend</span>
          </button>
        </div>

        {/* Expenses Registration Modal overlay */}
        {showAddForm && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-sm w-full p-6 relative">
              <button 
                onClick={() => setShowAddForm(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
              <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span>Register Spend Expense</span>
              </h4>
              <form onSubmit={handleExpenseSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Financial Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as BudgetLineItem['category'])}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Labor">Labor</option>
                    <option value="Software">Software</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Travel">Travel</option>
                    <option value="Contingency">Contingency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Expenditure Increment ($)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                    min="1"
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Spend Purpose Notes</label>
                  <input
                    type="text"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="e.g. AWS elastic namespace scaling addition"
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
                    Record Spend
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Ledger Category Table */}
        <div className="overflow-x-auto text-xs font-sans">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-450 uppercase tracking-wider text-[10px] font-semibold">
                <th className="p-4 pl-6">Budget Category</th>
                <th className="p-4 text-slate-600">Initial Allocation ($)</th>
                <th className="p-4">Actuals Spent YTD ($)</th>
                <th className="p-4">EAC Forecast ($)</th>
                <th className="p-4">Utilization</th>
                <th className="p-4 pl-8 max-w-sm">Strategic Category Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {budget.map(item => {
                const ratio = item.allocated > 0 ? (item.spent / item.allocated) * 100 : 0;
                const isOver = item.spent > item.allocated;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Category Label */}
                    <td className="p-4 pl-6 font-bold text-slate-800 flex items-center gap-1.5">
                      <span className="w-1.5 h-3 rounded-full bg-slate-900" />
                      <span>{item.category}</span>
                    </td>

                    {/* Capital Allocation Input/Editor */}
                    <td className="p-4" id={`allocation-col-${item.id}`}>
                      {editingId === item.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={editingValue}
                            onChange={e => setEditingValue(e.target.value)}
                            className="border border-slate-350 rounded p-1 w-24 text-xs font-semibold text-slate-850"
                            autoFocus
                          />
                          <button 
                            onClick={() => saveAllocation(item.id)}
                            className="bg-slate-900 text-white px-2 py-1 rounded text-[10px]"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="group flex items-center gap-2">
                          <span className="font-semibold text-slate-700">
                            ${item.allocated.toLocaleString()}
                          </span>
                          <button
                            onClick={() => startEditing(item)}
                            className="hidden group-hover:inline-block text-[10px] text-sky-600 hover:underline"
                          >
                            Adjust
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Spent YTD */}
                    <td className="p-4">
                      <span className={`font-semibold ${isOver ? 'text-rose-600' : 'text-slate-800'}`}>
                        ${item.spent.toLocaleString()}
                      </span>
                    </td>

                    {/* Forecasted */}
                    <td className="p-4 text-slate-600 font-medium font-mono">
                      ${item.forecasted.toLocaleString()}
                    </td>

                    {/* Usage Progress bar within Cell */}
                    <td className="p-4">
                      <div className="w-32">
                        <div className="flex justify-between text-[10px] font-medium text-slate-600 mb-1">
                          <span>Usage</span>
                          <span className={ratio > 100 ? 'text-rose-600 font-bold' : ''}>
                            {ratio.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${
                              ratio > 100 ? 'bg-rose-500' : ratio > 80 ? 'bg-amber-450' : 'bg-sky-500'
                            }`}
                            style={{ width: `${Math.min(ratio, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Notes scope */}
                    <td className="p-4 text-slate-500 font-medium pl-8 truncate max-w-sm" title={item.notes}>
                      {item.notes || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
