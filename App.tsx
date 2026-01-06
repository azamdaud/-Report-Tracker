import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  MoreVertical,
  Filter,
  Database,
  XCircle
} from 'lucide-react';

import { Card } from './components/ui/Card';
import { Scorecard } from './components/Scorecard';
import { TrendsChart, ApprovalRing } from './components/charts/DashboardCharts';
import { Heatmap } from './components/Heatmap';
import { DataSourceModal } from './components/DataSourceModal';
import { MOCK_REPORTS, STATUS_COLORS } from './constants';
import { Status, Report } from './types';
import { parseCSV } from './utils';

// Helper to determine if a pending report is "stale" (older than 3 days)
const isLate = (dateStr: string, status: Status): boolean => {
  if (status !== Status.Pending) return false;
  const date = new Date(dateStr);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 3;
};

const App: React.FC = () => {
  const [selectedSite, setSelectedSite] = useState<string>('All');
  const [reports, setReports] = useState<Report[]>(MOCK_REPORTS);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [usingLiveData, setUsingLiveData] = useState(false);

  // Load saved data on startup
  useEffect(() => {
    const savedUrl = localStorage.getItem('dashboard_data_url');
    if (savedUrl) {
      fetch(savedUrl)
        .then(res => {
          if (!res.ok) throw new Error("Failed to fetch saved URL");
          return res.text();
        })
        .then(text => {
          const data = parseCSV(text);
          if (data.length > 0) {
            setReports(data);
            setUsingLiveData(true);
          }
        })
        .catch(err => {
          console.error("Could not load auto-saved data:", err);
          // Optionally clear the bad URL
          // localStorage.removeItem('dashboard_data_url');
        });
    }
  }, []);

  const handleDisconnect = () => {
    localStorage.removeItem('dashboard_data_url');
    setReports(MOCK_REPORTS);
    setUsingLiveData(false);
    setSelectedSite('All');
  };

  // Dynamically extract unique site names from the current data
  const uniqueSites = useMemo(() => {
    const sites = new Set(reports.map(r => r.site));
    return Array.from(sites).sort();
  }, [reports]);

  // Filter Data
  const filteredReports = useMemo(() => {
    if (selectedSite === 'All') return reports;
    return reports.filter(r => r.site === selectedSite);
  }, [selectedSite, reports]);

  // Calculate Metrics
  const stats = useMemo(() => {
    const total = filteredReports.length;
    const pending = filteredReports.filter(r => r.status === Status.Pending).length;
    const approved = filteredReports.filter(r => r.status === Status.Approved).length;
    const missing = filteredReports.filter(r => r.status === Status.Missing).length;
    const completionRate = total > 0 ? Math.round((approved / total) * 100) : 0;

    return { total, pending, missing, completionRate, approved };
  }, [filteredReports]);

  // Aggregate Data for Charts
  const trendData = useMemo(() => {
    return uniqueSites.map(site => {
      const siteReports = reports.filter(r => r.site === site);
      return {
        site,
        totalUploads: siteReports.length,
        pending: siteReports.filter(r => r.status === Status.Pending).length,
        missing: siteReports.filter(r => r.status === Status.Missing).length,
        completionRate: 0 // calc if needed
      };
    });
  }, [reports, uniqueSites]);

  const donutData = useMemo(() => {
    return [
      { name: Status.Approved, value: stats.approved },
      { name: Status.Pending, value: stats.pending },
      { name: Status.Rejected, value: filteredReports.filter(r => r.status === Status.Rejected).length },
      { name: Status.Missing, value: stats.missing },
    ].filter(d => d.value > 0);
  }, [stats, filteredReports]);

  const handleDataLoaded = (newReports: Report[]) => {
    setReports(newReports);
    setUsingLiveData(true);
    // Reset filter if the selected site no longer exists in new data
    const newSites = new Set(newReports.map(r => r.site));
    if (selectedSite !== 'All' && !newSites.has(selectedSite)) {
      setSelectedSite('All');
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg text-dashboard-text font-sans p-6 selection:bg-dashboard-green selection:text-black">
      
      <DataSourceModal 
        isOpen={isDataModalOpen} 
        onClose={() => setIsDataModalOpen(false)} 
        onDataLoaded={handleDataLoaded} 
      />

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <LayoutDashboard className="text-dashboard-green" size={32} />
            Maritime Approval Dashboard
          </h1>
          <div className="text-dashboard-muted mt-1 flex items-center gap-2 h-6">
            Real-time overview of maintenance sites
            {usingLiveData && (
              <>
                <span className="text-xs bg-dashboard-green/20 text-dashboard-green px-2 py-0.5 rounded-full border border-dashboard-green/30">
                  Live Data Active
                </span>
                <button 
                  onClick={handleDisconnect}
                  className="text-xs text-dashboard-muted hover:text-dashboard-red underline flex items-center gap-1 ml-2 transition-colors"
                  title="Disconnect sheet and revert to demo data"
                >
                  <XCircle size={12} />
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Data Source Button */}
          <button 
            onClick={() => setIsDataModalOpen(true)}
            className="flex items-center gap-2 bg-dashboard-card border border-white/10 hover:bg-white/5 text-dashboard-text px-4 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            <Database size={16} className="text-dashboard-green" />
            <span className="hidden sm:inline">Connect Data</span>
          </button>

          {/* Site Filter */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter size={18} className="text-dashboard-muted" />
            </div>
            <select 
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="bg-dashboard-card text-white border border-white/10 rounded-lg py-2.5 pl-10 pr-10 focus:ring-2 focus:ring-dashboard-green focus:border-transparent outline-none appearance-none cursor-pointer hover:bg-white/5 transition-colors min-w-[160px]"
            >
              <option value="All">All Sites</option>
              {uniqueSites.map(site => (
                <option key={site} value={site}>{site}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <MoreVertical size={16} className="text-dashboard-muted opacity-50" />
            </div>
          </div>
        </div>
      </header>

      {/* Top Row: The Pulse (Scorecards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Scorecard 
          title="Total Reports" 
          value={stats.total} 
          subtext="Current reporting period"
          icon={<FileText size={28} className="text-blue-400" />}
        />
        <Scorecard 
          title="Pending Approval" 
          value={stats.pending} 
          colorClass="text-dashboard-yellow"
          subtext={`${stats.missing} reports missing`}
          icon={<Clock size={28} className="text-dashboard-yellow" />}
        />
        <Scorecard 
          title="Completion Rate" 
          value={`${stats.completionRate}%`} 
          colorClass={stats.completionRate > 80 ? 'text-dashboard-green' : 'text-dashboard-red'}
          subtext="Target: 95%"
          icon={<CheckCircle2 size={28} className={stats.completionRate > 80 ? 'text-dashboard-green' : 'text-dashboard-red'} />}
        />
      </div>

      {/* Middle Row: Trends & Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        
        {/* Bar Chart (Trends) */}
        <div className="lg:col-span-5">
           <Card title="Site Activity Trends">
             <TrendsChart data={trendData} />
           </Card>
        </div>

        {/* Donut Chart (Progress Ring) */}
        <div className="lg:col-span-3">
          <Card title="Approval Status">
            <ApprovalRing statusCounts={donutData} />
          </Card>
        </div>

        {/* Heatmap (Site Status) */}
        <div className="lg:col-span-4">
          <Card title="Monthly Site Pulse">
            <Heatmap data={null} siteNames={uniqueSites} />
          </Card>
        </div>
      </div>

      {/* Bottom Section: The Action Table */}
      <div className="mb-12">
        <Card title="Pending Actions & Recent Uploads">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-dashboard-muted text-sm uppercase tracking-wider">
                  <th className="py-4 px-4 font-medium">Status</th>
                  <th className="py-4 px-4 font-medium">Site</th>
                  <th className="py-4 px-4 font-medium">Date</th>
                  <th className="py-4 px-4 font-medium">Uploader</th>
                  <th className="py-4 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filteredReports.map((report) => {
                  const late = isLate(report.date, report.status);
                  // Row styling logic
                  let rowClass = "border-b border-white/5 hover:bg-white/5 transition-colors";
                  if (report.status === Status.Pending) rowClass += " bg-yellow-900/10";
                  
                  return (
                    <tr key={report.id} className={rowClass}>
                      <td className="py-3 px-4">
                        <span 
                          className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold border"
                          style={{
                            color: STATUS_COLORS[report.status],
                            borderColor: `${STATUS_COLORS[report.status]}30`,
                            backgroundColor: `${STATUS_COLORS[report.status]}10`
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[report.status] }}></span>
                          {report.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium">{report.site}</td>
                      <td className="py-3 px-4">
                        <span className={late ? "text-dashboard-red font-bold flex items-center gap-1" : "text-dashboard-muted"}>
                          {report.date}
                          {late && <AlertTriangle size={14} />}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-dashboard-text">{report.uploader}</td>
                      <td className="py-3 px-4 text-right">
                        <a 
                          href={report.reportUrl}
                          className="inline-flex items-center gap-1.5 text-dashboard-green hover:text-white hover:underline transition-all text-xs font-bold uppercase tracking-wide cursor-pointer"
                        >
                          <ExternalLink size={14} />
                          View Report
                        </a>
                      </td>
                    </tr>
                  );
                })}
                {filteredReports.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-dashboard-muted">
                      No reports found for this selection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default App;