import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: {
    text: string;
    variant: 'success' | 'warning' | 'danger' | 'info';
  };
  trend?: string;
}

export function MetricCard({ title, value, subtitle, icon, badge, trend }: MetricCardProps) {
  const badgeColors = {
    success: 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40',
    warning: 'bg-amber-950/60 text-amber-400 border-amber-800/40',
    danger: 'bg-rose-950/60 text-rose-400 border-rose-800/40',
    info: 'bg-blue-950/60 text-blue-400 border-blue-800/40',
  };

  return (
    <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5 shadow-sm hover:border-slate-600/80 transition-all">
      <div className="flex items-center justify-between text-slate-400 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider">{title}</span>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {badge && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${badgeColors[badge.variant]}`}>
            {badge.text}
          </span>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-2 text-xs text-slate-400 flex items-center justify-between">
          <span>{subtitle}</span>
          {trend && <span className="font-medium text-slate-300">{trend}</span>}
        </div>
      )}
    </div>
  );
}

