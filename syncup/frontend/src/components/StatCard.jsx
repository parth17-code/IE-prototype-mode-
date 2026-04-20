import React from 'react';

export default function StatCard({ icon, label, value, sub, color = 'ink', delay = 0 }) {
  const colors = {
    ink:     { bg: 'bg-ink-50',     icon: 'text-ink-600',     border: 'border-ink-100' },
    amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   border: 'border-amber-100' },
    emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100' },
    blue:    { bg: 'bg-blue-50',    icon: 'text-blue-600',    border: 'border-blue-100' },
    red:     { bg: 'bg-red-50',     icon: 'text-red-500',     border: 'border-red-100' },
  };
  const c = colors[color] || colors.ink;

  return (
    <div
      className={`card-hover border ${c.border} animate-fade-up`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
          <span className={`${c.icon}`}>{icon}</span>
        </div>
        {sub && <span className="text-xs text-gray-400 font-body bg-gray-100 px-2 py-0.5 rounded-full">{sub}</span>}
      </div>
      <p className="font-display font-bold text-3xl text-gray-900 leading-none">{value}</p>
      <p className="text-sm text-gray-500 font-body mt-1">{label}</p>
    </div>
  );
}
