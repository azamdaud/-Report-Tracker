import React, { useState } from 'react';
import { X, Download, Link as LinkIcon, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Report } from '../types';
import { parseCSV } from '../utils';

interface DataSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataLoaded: (reports: Report[]) => void;
}

export const DataSourceModal: React.FC<DataSourceModalProps> = ({ isOpen, onClose, onDataLoaded }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const downloadTemplate = () => {
    const headers = ['id,site,date,uploader,reportUrl,status'];
    const example = ['101,Site A,2023-10-25,John Doe,https://example.com/report.pdf,Pending'];
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(example).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "dashboard_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFetch = async () => {
    if (!url) {
      setError("Please enter a URL");
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch data");
      const text = await response.text();
      const reports = parseCSV(text);
      
      if (reports.length === 0) {
        throw new Error("No valid data found in CSV");
      }

      // Save URL to localStorage for persistence
      localStorage.setItem('dashboard_data_url', url);

      onDataLoaded(reports);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-dashboard-card border border-white/10 rounded-xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <LinkIcon size={20} className="text-dashboard-green" />
            Connect Google Sheet
          </h2>
          <button onClick={onClose} className="text-dashboard-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Step 1 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Step 1: Get the Template</h3>
            <p className="text-sm text-dashboard-muted">Download the CSV template to ensure your Google Sheet has the correct columns.</p>
            <button 
              onClick={downloadTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-medium transition-colors text-dashboard-text"
            >
              <Download size={16} />
              Download Template.csv
            </button>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Step 2: Publish Sheet</h3>
            <p className="text-sm text-dashboard-muted">
              In Google Sheets, go to <span className="text-white font-mono bg-white/10 px-1 rounded">File</span> {'>'} <span className="text-white font-mono bg-white/10 px-1 rounded">Share</span> {'>'} <span className="text-white font-mono bg-white/10 px-1 rounded">Publish to web</span>.
            </p>
            <p className="text-sm text-dashboard-muted">
              Select "Entire Document" (or your specific tab) and choose <span className="text-dashboard-green font-bold">Comma-separated values (.csv)</span>.
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Step 3: Paste Link</h3>
            <div className="relative">
              <input 
                type="text" 
                placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:ring-2 focus:ring-dashboard-green focus:border-transparent outline-none transition-all placeholder:text-white/20"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-dashboard-red text-xs animate-in slide-in-from-top-1">
                <AlertCircle size={14} />
                {error}
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 text-dashboard-green text-xs animate-in slide-in-from-top-1">
                <CheckCircle2 size={14} />
                Data successfully loaded! Closing...
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-dashboard-muted hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleFetch}
            disabled={loading || success}
            className="px-6 py-2 bg-dashboard-green hover:bg-green-500 text-black font-bold rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? 'Loading...' : 'Connect & Load'}
          </button>
        </div>

      </div>
    </div>
  );
};