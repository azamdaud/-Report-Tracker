import React from 'react';

interface ScorecardProps {
  title: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  colorClass?: string;
  icon: React.ReactNode;
}

export const Scorecard: React.FC<ScorecardProps> = ({ title, value, subtext, colorClass = 'text-white', icon }) => {
  return (
    <div className="bg-dashboard-card rounded-xl p-6 shadow-lg border border-white/5 flex items-center justify-between">
      <div>
        <p className="text-dashboard-muted text-sm font-medium uppercase tracking-wider mb-1">{title}</p>
        <h2 className={`text-4xl font-bold ${colorClass}`}>{value}</h2>
        {subtext && <p className="text-xs text-dashboard-muted mt-2">{subtext}</p>}
      </div>
      <div className="bg-white/5 p-4 rounded-full">
        {icon}
      </div>
    </div>
  );
};