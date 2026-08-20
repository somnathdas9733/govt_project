import React from 'react';
import { X, Calculator, HelpCircle, CheckCircle2, Flame, Users, Layers, DollarSign } from 'lucide-react';

interface PriorityFormulaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PriorityFormulaModal: React.FC<PriorityFormulaModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900/95 border border-slate-700/60 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto backdrop-blur-xl">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition border border-slate-700/50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              DPI Priority Score Mathematical Formulation
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              5-Factor Multi-Criteria Decision Framework (Page 4 Spec)
            </p>
          </div>
        </div>

        {/* Master Formula Box */}
        <div className="bg-slate-800/40 rounded-2xl p-4 sm:p-5 border border-indigo-500/30 font-mono text-center shadow-inner">
          <span className="text-[11px] text-indigo-300 uppercase font-semibold block mb-1 tracking-wider">
            Core Algorithm:
          </span>
          <p className="text-xs sm:text-sm font-bold text-cyan-300 leading-relaxed">
            Priority Score = Citizen Demand (25%) + Population Impact (20%) + Infrastructure Gap (25%) + Urgency (15%) + Existing Investment Gap (15%)
          </p>
        </div>

        {/* Factor Breakdown List */}
        <div className="space-y-3 text-xs text-slate-300">
          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between font-bold text-indigo-400">
              <span className="flex items-center">
                <Users className="w-3.5 h-3.5 mr-1.5" /> 1. Citizen Demand (0 - 25 pts)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Weight: 25%</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Calculated dynamically from real-time multilingual grievance volume (Voice, WhatsApp, Web) ingested per district and category.
            </p>
          </div>

          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between font-bold text-blue-400">
              <span className="flex items-center">
                <Users className="w-3.5 h-3.5 mr-1.5" /> 2. Population Impact (0 - 20 pts)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Weight: 20%</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Scales with census population density, ensuring interventions benefit maximum citizen volume (e.g. 900,000 in District C).
            </p>
          </div>

          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between font-bold text-rose-400">
              <span className="flex items-center">
                <Layers className="w-3.5 h-3.5 mr-1.5" /> 3. Infrastructure Gap (0 - 25 pts)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Weight: 25%</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Inverse of public infrastructure scores (Road Index 25/100, Healthcare Index 30/100). Lower existing baseline = higher deficit points.
            </p>
          </div>

          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between font-bold text-amber-400">
              <span className="flex items-center">
                <Flame className="w-3.5 h-3.5 mr-1.5" /> 4. Urgency & Severity Factor (0 - 15 pts)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Weight: 15%</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Classified by Gemini 3.7 AI: Life-safety hazards, emergency health access, and critical school collapses receive maximum urgency weight.
            </p>
          </div>

          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between font-bold text-emerald-400">
              <span className="flex items-center">
                <DollarSign className="w-3.5 h-3.5 mr-1.5" /> 5. Existing Investment Gap (0 - 15 pts)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Weight: 15%</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Measures per-capita underfunding relative to regional benchmarks, prioritizing historically neglected districts.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold shadow-lg shadow-indigo-500/25 transition"
          >
            Close Formula Explainer
          </button>
        </div>
      </div>
    </div>
  );
};
