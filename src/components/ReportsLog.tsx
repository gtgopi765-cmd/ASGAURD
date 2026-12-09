import React, { useState } from 'react';
import { FieldReport } from '../types';
import { 
  ShieldCheck, 
  MapPin, 
  AlertCircle, 
  Clock, 
  User, 
  PlusCircle, 
  Search,
  Filter
} from 'lucide-react';

interface ReportsLogProps {
  reports: FieldReport[];
  onOpenReportModal: () => void;
}

export const ReportsLog: React.FC<ReportsLogProps> = ({
  reports,
  onOpenReportModal,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredReports = reports.filter((r) => {
    const matchesSeverity = filterSeverity === 'ALL' || r.severity === filterSeverity;
    const matchesSearch =
      r.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reporterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.observedAnomaly.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Ground Reconnaissance & Patrol Observation Uplink
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Direct feed from SDRF, BRO Border Patrols, PWD Hill Engineers & Village Wardens
          </p>
        </div>

        <button
          onClick={onOpenReportModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold transition shadow-md shadow-rose-950/60"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Log Field Observation</span>
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-wrap items-center gap-2.5 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono">
        <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-700 flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by location, officer, or anomaly..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-slate-200 focus:outline-none w-full text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">Severity:</span>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:outline-none"
          >
            <option value="ALL">All Levels</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">High Only</option>
            <option value="MODERATE">Moderate</option>
          </select>
        </div>
      </div>

      {/* Reports feed list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
              report.severity === 'CRITICAL'
                ? 'bg-rose-950/20 border-rose-800/60 shadow-md shadow-rose-950/30'
                : report.severity === 'HIGH'
                ? 'bg-amber-950/20 border-amber-800/50'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      report.severity === 'CRITICAL'
                        ? 'bg-rose-500 animate-ping'
                        : report.severity === 'HIGH'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span className="text-xs font-mono font-bold uppercase text-white">
                    {report.observedAnomaly}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    report.severity === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : report.severity === 'HIGH'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                  }`}
                >
                  {report.severity}
                </span>
              </div>

              <div className="mt-2.5">
                <h3 className="text-sm font-bold font-sans text-slate-100 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  {report.locationName}
                </h3>
                <p className="text-xs text-slate-300 font-sans mt-2 leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
                  {report.notes}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 gap-2">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-slate-300 font-semibold">{report.reporterName}</span>
                <span>({report.role})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-cyan-400">Lat {report.lat}, Lng {report.lng}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3 h-3" />
                  {report.timestamp}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
