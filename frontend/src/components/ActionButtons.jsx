import React from 'react';
import { FileSearch, Sparkles, BrainCircuit, Code, AlertTriangle } from 'lucide-react';

export default function ActionButtons({ onAction, disabled, activeAction }) {
  const actions = [
    {
      key: 'summarize',
      label: 'Summarize Document',
      description: 'Generate a concise summary of the document',
      icon: FileSearch,
      colorClass: 'text-blue-400 group-hover:text-blue-300 border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/30',
      glowClass: 'group-hover:shadow-[0_0_15px_rgba(96,165,250,0.15)]',
    },
    {
      key: 'classify',
      label: 'Identify Type',
      description: 'Detect class (Aadhaar, PAN, DL, etc.)',
      icon: Sparkles,
      colorClass: 'text-emerald-400 group-hover:text-emerald-300 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30',
      glowClass: 'group-hover:shadow-[0_0_15px_rgba(52,211,153,0.15)]',
    },
    {
      key: 'extract',
      label: 'Extract JSON',
      description: 'Get standard structured document schema',
      icon: Code,
      colorClass: 'text-violet-400 group-hover:text-violet-300 border-violet-500/20 bg-violet-500/5 hover:bg-violet-500/10 hover:border-violet-500/30',
      glowClass: 'group-hover:shadow-[0_0_15px_rgba(167,139,250,0.15)]',
    },
    {
      key: 'explain',
      label: 'Explain Simply',
      description: 'Simplify complex text and remove jargon',
      icon: BrainCircuit,
      colorClass: 'text-amber-400 group-hover:text-amber-300 border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500/30',
      glowClass: 'group-hover:shadow-[0_0_15px_rgba(251,191,36,0.15)]',
    },
    {
      key: 'important',
      label: 'Detect Important Info',
      description: 'Highlight dates, amounts, and critical warnings',
      icon: AlertTriangle,
      colorClass: 'text-rose-400 group-hover:text-rose-300 border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 hover:border-rose-500/30',
      glowClass: 'group-hover:shadow-[0_0_15px_rgba(248,113,113,0.15)]',
    },
  ];

  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
        Quick Smart Actions
      </h3>
      <div className="flex flex-col gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          const isLoading = activeAction === act.key;
          
          return (
            <button
              key={act.key}
              onClick={() => onAction(act.key)}
              disabled={disabled || isLoading}
              className={`group flex items-start text-left gap-3.5 p-3.5 rounded-2xl border transition-all duration-300 ${act.colorClass} ${act.glowClass} ${
                disabled 
                  ? 'opacity-40 cursor-not-allowed border-slate-800 bg-transparent text-slate-500' 
                  : 'cursor-pointer'
              }`}
            >
              <div className={`p-2.5 rounded-xl bg-slate-900/60 border border-white/5 flex-shrink-0 relative ${
                isLoading ? 'animate-pulse' : ''
              }`}>
                {isLoading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-t-transparent border-violet-400 animate-spin" />
                ) : (
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                  {act.label}
                </span>
                <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors mt-0.5 leading-relaxed font-light">
                  {act.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
