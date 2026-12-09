import React from 'react';
import { 
  ShieldAlert, 
  Radio, 
  Volume2, 
  VolumeX, 
  Flame, 
  AlertTriangle, 
  Users, 
  CloudRain, 
  PlusCircle, 
  Sparkles 
} from 'lucide-react';
import { LandslideZone } from '../types';

interface HeaderProps {
  zones: LandslideZone[];
  isSirenActive: boolean;
  onToggleSiren: () => void;
  onOpenReportModal: () => void;
  onOpenScenarioModal: () => void;
  activeTab: 'map' | 'priority' | 'telemetry' | 'reports';
  setActiveTab: (tab: 'map' | 'priority' | 'telemetry' | 'reports') => void;
}

export const Header: React.FC<HeaderProps> = ({
  zones,
  isSirenActive,
  onToggleSiren,
  onOpenReportModal,
  onOpenScenarioModal,
  activeTab,
  setActiveTab,
}) => {
  const criticalCount = zones.filter((z) => z.riskLevel === 'CRITICAL').length;
  const highCount = zones.filter((z) => z.riskLevel === 'HIGH').length;
  const totalPopulationAtRisk = zones
    .filter((z) => z.riskLevel === 'CRITICAL' || z.riskLevel === 'HIGH')
    .reduce((acc, z) => acc + z.population, 0);

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40">
      {/* Top Warning Ribbon */}
      <div className="bg-gradient-to-r from-rose-950/80 via-red-900/60 to-slate-950 border-b border-rose-800/40 px-4 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          </span>
          <span className="font-mono uppercase font-bold text-rose-300 tracking-wider flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 animate-pulse text-rose-400" />
            DEFENSE COMMAND ACTIVE • NORTHEAST MONSOON ADVISORY CODE RED
          </span>
          <span className="hidden md:inline text-slate-400">|</span>
          <span className="hidden md:inline text-slate-300 font-mono text-[11px]">
            INSAT-3DR Satellite Feed: Synced • IMD Doppler Siliguri & Agartala: Active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-toggle-siren"
            onClick={onToggleSiren}
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold transition-all border ${
              isSirenActive
                ? 'bg-rose-500/20 text-rose-300 border-rose-500 animate-pulse'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Toggle audible emergency siren warning"
          >
            {isSirenActive ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-rose-400" />
                <span>SIREN ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>SIREN MUTED</span>
              </>
            )}
          </button>
          <span className="font-mono text-[11px] text-slate-400">
            SYS TIME: {new Date().toLocaleTimeString('en-US', { hour12: false })} IST
          </span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand identity */}
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-rose-600 via-red-700 to-amber-700 text-white shadow-lg shadow-rose-900/40 ring-1 ring-white/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold font-display tracking-wide text-white flex items-center gap-2">
                ASGAURD
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-normal">
                  v3.8 AI
                </span>
              </h1>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-600" />
              <p className="hidden sm:block text-xs text-slate-400 font-medium">
                AI Landslide Early Warning & Evacuation Command Center
              </p>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Geological Survey of India & NDMA Real-Time Response Grid • NE Hill Sectors
            </p>
          </div>
        </div>

        {/* Quick Operational Metrics */}
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto pb-1 md:pb-0">
          <div className="px-3 py-1.5 rounded-lg bg-rose-950/40 border border-rose-800/40 flex items-center gap-2.5">
            <Flame className="w-4 h-4 text-rose-400 animate-pulse" />
            <div>
              <div className="text-[10px] uppercase font-mono text-rose-300/80 font-semibold leading-none">
                Critical Sectors
              </div>
              <div className="text-sm font-bold font-mono text-rose-200 mt-0.5">
                {criticalCount} <span className="text-[10px] font-normal text-rose-400">Immediate Risk</span>
              </div>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-800/40 flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-[10px] uppercase font-mono text-amber-300/80 font-semibold leading-none">
                High Watch
              </div>
              <div className="text-sm font-bold font-mono text-amber-200 mt-0.5">
                {highCount} <span className="text-[10px] font-normal text-amber-400">Sectors</span>
              </div>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-2.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400 font-semibold leading-none">
                Population Threat
              </div>
              <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
                {(totalPopulationAtRisk / 1000).toFixed(1)}k <span className="text-[10px] font-normal text-slate-400">Citizens</span>
              </div>
            </div>
          </div>

          {/* Action triggers */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <button
              id="btn-simulate-scenario"
              onClick={onOpenScenarioModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/50 text-indigo-200 text-xs font-semibold font-mono transition-all shadow-sm shadow-indigo-900/30 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>Simulate Scenario</span>
            </button>

            <button
              id="btn-report-incident"
              onClick={onOpenReportModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold font-mono transition-all shadow-md shadow-rose-900/30 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Log Field Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="px-4 flex items-center justify-between border-t border-slate-800/60 bg-slate-950/60 text-xs">
        <div className="flex items-center space-x-1">
          <button
            id="nav-tab-map"
            onClick={() => setActiveTab('map')}
            className={`px-3 py-2 font-medium font-mono transition-all border-b-2 ${
              activeTab === 'map'
                ? 'border-rose-500 text-rose-300 font-semibold bg-rose-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Tactical GIS Grid & 3D Model
          </button>
          <button
            id="nav-tab-priority"
            onClick={() => setActiveTab('priority')}
            className={`px-3 py-2 font-medium font-mono transition-all border-b-2 ${
              activeTab === 'priority'
                ? 'border-rose-500 text-rose-300 font-semibold bg-rose-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Emergency Evacuation & NDRF Dispatch
          </button>
          <button
            id="nav-tab-telemetry"
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-2 font-medium font-mono transition-all border-b-2 ${
              activeTab === 'telemetry'
                ? 'border-rose-500 text-rose-300 font-semibold bg-rose-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Hydrological & Sensor Telemetry
          </button>
          <button
            id="nav-tab-reports"
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-2 font-medium font-mono transition-all border-b-2 ${
              activeTab === 'reports'
                ? 'border-rose-500 text-rose-300 font-semibold bg-rose-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Ground Patrol Recon Log
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <CloudRain className="w-3.5 h-3.5 text-blue-400" />
          <span>Active Monsoon Wave: Northeast Bay of Bengal Low Dep. 03B</span>
        </div>
      </div>
    </header>
  );
};
