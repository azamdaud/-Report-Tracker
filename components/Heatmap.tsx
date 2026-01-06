import React from 'react';
import { Status } from '../types';

// Mock generating 6 months of data for visualization purposes
const MONTHS = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];

interface HeatmapProps {
  data: any; // Simplified for this demo
  siteNames: string[];
}

export const Heatmap: React.FC<HeatmapProps> = ({ siteNames }) => {
  // Random status generator for the visual effect
  const getRandomStatus = (site: string, month: string): Status | null => {
    // Just for demo visuals to populate the grid
    const hash = (site.charCodeAt(0) + month.charCodeAt(0)) % 10;
    if (hash > 7) return Status.Missing;
    if (hash > 5) return Status.Pending;
    if (hash > 2) return Status.Approved;
    return Status.Approved;
  };

  const getStatusColor = (status: Status | null) => {
    switch (status) {
      case Status.Approved: return 'bg-dashboard-green/80 hover:bg-dashboard-green';
      case Status.Pending: return 'bg-dashboard-yellow/80 hover:bg-dashboard-yellow';
      case Status.Missing: return 'bg-dashboard-red/80 hover:bg-dashboard-red';
      default: return 'bg-neutral-800';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr>
            <th className="py-2 text-dashboard-muted font-medium">Site</th>
            {MONTHS.map(m => (
              <th key={m} className="py-2 text-center text-dashboard-muted font-medium">{m}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {siteNames.map(site => (
            <tr key={site} className="border-b border-white/5 last:border-0">
              <td className="py-3 font-semibold text-dashboard-text">{site}</td>
              {MONTHS.map(month => (
                <td key={month} className="py-3 text-center">
                  <div 
                    className={`h-6 w-6 rounded-md mx-auto transition-colors duration-200 cursor-pointer ${getStatusColor(getRandomStatus(site, month))}`}
                    title={`${site} - ${month}`}
                  />
                </td>
              ))}
            </tr>
          ))}
          {siteNames.length === 0 && (
            <tr>
              <td colSpan={MONTHS.length + 1} className="py-4 text-center text-dashboard-muted">
                No sites available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};