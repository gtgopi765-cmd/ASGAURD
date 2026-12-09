import React, { useState, useEffect } from 'react';
import { 
  INITIAL_ZONES, 
  EVACUATION_SHELTERS, 
  ROADBLOCK_INCIDENTS, 
  INITIAL_FIELD_REPORTS 
} from './data/mockData';
import { 
  LandslideZone, 
  EvacuationShelter, 
  RoadblockIncident, 
  FieldReport 
} from './types';
import { Header } from './components/Header';
import { GisMap } from './components/GisMap';
import { AiRiskPanel } from './components/AiRiskPanel';
import { PriorityMatrix } from './components/PriorityMatrix';
import { TelemetryCharts } from './components/TelemetryCharts';
import { ReportsLog } from './components/ReportsLog';
import { FieldReportModal } from './components/FieldReportModal';
import { ScenarioSimulatorModal } from './components/ScenarioSimulatorModal';
import { playSirenTone } from './utils/audioAlert';
import { 
  ShieldAlert, 
  Bell, 
  Compass, 
  CheckCircle2, 
  Info,
  ChevronRight
} from 'lucide-react';

export default function App() {
  const [zones, setZones] = useState<LandslideZone[]>(INITIAL_ZONES);
  const [shelters, setShelters] = useState<EvacuationShelter[]>(EVACUATION_SHELTERS);
  const [roadblocks, setRoadblocks] = useState<RoadblockIncident[]>(ROADBLOCK_INCIDENTS);
  const [reports, setReports] = useState<FieldReport[]>(INITIAL_FIELD_REPORTS);

  const [selectedZone, setSelectedZone] = useState<LandslideZone>(INITIAL_ZONES[0]);
  const [activeTab, setActiveTab] = useState<'map' | 'priority' | 'telemetry' | 'reports'>('map');
  const [isSirenActive, setIsSirenActive] = useState<boolean>(false);

  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const handleToggleSiren = () => {
    const nextState = !isSirenActive;
    setIsSirenActive(nextState);
    playSirenTone(nextState);
    showNotification(nextState ? 'Audible emergency siren protocol ACTIVE' : 'Siren muted');
  };

  const handleSelectZone = (zone: LandslideZone) => {
    setSelectedZone(zone);
  };

  const handleDispatchAction = (zoneId: string, actionType: string) => {
    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== zoneId) return z;
        let newStatus: LandslideZone['activeStatus'] = z.activeStatus;
        if (actionType === 'EVACUATE') newStatus = 'Evacuation Ordered';
        if (actionType === 'DISPATCH_NDRF') newStatus = 'Evacuation Ordered';
        if (actionType === 'CLOSE_HIGHWAY') newStatus = 'High Vigilance';
        return { ...z, activeStatus: newStatus };
      })
    );

    const targetZone = zones.find((z) => z.id === zoneId);
    showNotification(
      `Tactical directive: ${actionType} logged for ${targetZone?.name || 'Sector'}. NDRF & District Magistrate notified.`
    );
  };

  const handleAddReport = (newReport: FieldReport) => {
    setReports((prev) => [newReport, ...prev]);
    showNotification(`New reconnaissance report transmitted from ${newReport.locationName}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-rose-500/30 selection:text-rose-200">
      {/* Tactical Header */}
      <Header
        zones={zones}
        isSirenActive={isSirenActive}
        onToggleSiren={handleToggleSiren}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenScenarioModal={() => setIsScenarioModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Floating Status Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900/95 border border-rose-600/70 text-rose-200 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 font-mono text-xs animate-bounce">
          <Bell className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-3 sm:p-5 max-w-7xl w-full mx-auto flex flex-col gap-5">
        {activeTab === 'map' && (
          <div className="flex flex-col gap-5">
            {/* Quick Sector Selector Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs font-mono">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-rose-400" />
                <span className="text-slate-300 font-bold">ACTIVE MONITORING SECTOR:</span>
                <select
                  value={selectedZone.id}
                  onChange={(e) => {
                    const z = zones.find((item) => item.id === e.target.value);
                    if (z) handleSelectZone(z);
                  }}
                  className="bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:border-rose-500"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      [{z.riskLevel}] {z.name} ({z.district}, {z.state})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 text-slate-400">
                <span>Lat {selectedZone.lat}° N, Lng {selectedZone.lng}° E</span>
                <span>•</span>
                <span className="text-rose-400 font-bold">{selectedZone.activeStatus}</span>
              </div>
            </div>

            {/* Tactical GIS Map */}
            <GisMap
              zones={zones}
              shelters={shelters}
              roadblocks={roadblocks}
              selectedZone={selectedZone}
              onSelectZone={handleSelectZone}
            />

            {/* Explainable AI Risk Panel */}
            <AiRiskPanel
              selectedZone={selectedZone}
              onZoneUpdated={(updated) => {
                setZones((prev) => prev.map((z) => (z.id === updated.id ? updated : z)));
                setSelectedZone(updated);
              }}
            />
          </div>
        )}

        {activeTab === 'priority' && (
          <PriorityMatrix
            zones={zones}
            shelters={shelters}
            roadblocks={roadblocks}
            onSelectZone={(zone) => {
              setSelectedZone(zone);
              setActiveTab('map');
            }}
            onDispatchAction={handleDispatchAction}
          />
        )}

        {activeTab === 'telemetry' && (
          <TelemetryCharts zones={zones} />
        )}

        {activeTab === 'reports' && (
          <ReportsLog
            reports={reports}
            onOpenReportModal={() => setIsReportModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-3 text-center text-slate-500 text-xs font-mono">
        <div className="flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto gap-2">
          <span>
            ASGAURD • Automated Landslide Early Warning & Disaster Defense System
          </span>
          <span>
            Geological Survey of India (GSI) & National Disaster Management Authority (NDMA) Grid
          </span>
        </div>
      </footer>

      {/* Modals */}
      <FieldReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitReport={handleAddReport}
      />

      <ScenarioSimulatorModal
        isOpen={isScenarioModalOpen}
        onClose={() => setIsScenarioModalOpen(false)}
      />
    </div>
  );
}
