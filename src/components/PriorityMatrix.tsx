import React from 'react';
import { 
  LandslideZone, 
  EvacuationShelter, 
  RoadblockIncident 
} from '../types';
import { 
  AlertTriangle, 
  Flame, 
  Users, 
  ShieldCheck, 
  Send, 
  Compass, 
  Building, 
  Phone, 
  CheckCircle,
  Truck,
  ArrowRight
} from 'lucide-react';

interface PriorityMatrixProps {
  zones: LandslideZone[];
  shelters: EvacuationShelter[];
  roadblocks: RoadblockIncident[];
  onSelectZone: (zone: LandslideZone) => void;
  onDispatchAction: (zoneId: string, actionType: string) => void;
}

export const PriorityMatrix: React.FC<PriorityMatrixProps> = ({
  zones,
  shelters,
  roadblocks,
  onSelectZone,
  onDispatchAction,
}) => {
  // Sort zones by criticality: factor of safety ascending (lowest FoS = most dangerous), then rainfall
  const sortedZones = [...zones].sort((a, b) => {
    if (a.riskLevel === 'CRITICAL' && b.riskLevel !== 'CRITICAL') return -1;
    if (b.riskLevel === 'CRITICAL' && a.riskLevel !== 'CRITICAL') return 1;
    return a.factorOfSafety - b.factorOfSafety;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* 2 Cols: Ranked Emergency Zone Action Board */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
              Emergency Evacuation & Dispatch Priority Matrix
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Composite Hazard Ranking (FoS &lt; 1.0, Pore Saturation &gt; 85%, Population Exposure)
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
            {zones.length} Sectors Calibrated
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {sortedZones.map((zone, idx) => (
            <div
              key={zone.id}
              className={`p-4 rounded-xl border transition-all ${
                zone.riskLevel === 'CRITICAL'
                  ? 'bg-rose-950/20 border-rose-800/60 shadow-lg shadow-rose-950/30'
                  : zone.riskLevel === 'HIGH'
                  ? 'bg-amber-950/15 border-amber-800/50'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 font-mono text-xs font-bold text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold font-display text-white">
                        {zone.name}
                      </h3>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          zone.riskLevel === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : zone.riskLevel === 'HIGH'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        }`}
                      >
                        {zone.riskLevel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {zone.district}, {zone.state} • Geological Formation: {zone.geology}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onSelectZone(zone)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-xs font-mono">
                <div>
                  <div className="text-[10px] text-slate-400">Factor of Safety</div>
                  <div className={`font-bold ${zone.factorOfSafety < 1.0 ? 'text-rose-400' : 'text-amber-400'}`}>
                    {zone.factorOfSafety.toFixed(2)} FoS
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">24h Rainfall</div>
                  <div className="text-cyan-300 font-bold">
                    {zone.rainfall24h} mm <span className="text-[10px] text-slate-400">(&gt;{zone.rainfallThreshold})</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Soil Saturation</div>
                  <div className="text-blue-300 font-bold">{zone.soilMoisture}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Civilians at Risk</div>
                  <div className="text-slate-200 font-bold">{zone.population.toLocaleString()}</div>
                </div>
              </div>

              {/* Action buttons bar */}
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-slate-800/60">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold mr-1">
                  Tactical Order:
                </span>
                <button
                  onClick={() => onDispatchAction(zone.id, 'EVACUATE')}
                  className="px-2.5 py-1 rounded bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/50 text-rose-200 text-[11px] font-mono font-semibold transition"
                >
                  Code Red Evacuation
                </button>
                <button
                  onClick={() => onDispatchAction(zone.id, 'DISPATCH_NDRF')}
                  className="px-2.5 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/50 text-indigo-200 text-[11px] font-mono font-semibold transition"
                >
                  Deploy NDRF Battalion
                </button>
                <button
                  onClick={() => onDispatchAction(zone.id, 'CLOSE_HIGHWAY')}
                  className="px-2.5 py-1 rounded bg-orange-600/30 hover:bg-orange-600/50 border border-orange-500/50 text-orange-200 text-[11px] font-mono font-semibold transition"
                >
                  Halt Highway Traffic
                </button>

                <span className="ml-auto text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Status: {zone.activeStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 1 Col: Shelters & Roadblocks status */}
      <div className="flex flex-col gap-4">
        {/* Relief Camps */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold font-display text-white flex items-center gap-1.5">
              <Building className="w-4 h-4 text-emerald-400" />
              Evacuation Relief Centers
            </h3>
            <span className="text-[10px] font-mono text-emerald-400">
              {shelters.filter((s) => s.status === 'OPEN').length} Active
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {shelters.map((shelter) => (
              <div
                key={shelter.id}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono flex flex-col gap-1.5"
              >
                <div className="flex justify-between items-start">
                  <span className="font-bold text-slate-200 font-sans text-xs">{shelter.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                    {shelter.status}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Occupancy</span>
                    <span>
                      {shelter.currentOccupancy} / {shelter.capacity} (
                      {Math.round((shelter.currentOccupancy / shelter.capacity) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        shelter.currentOccupancy / shelter.capacity > 0.8
                          ? 'bg-rose-500'
                          : 'bg-emerald-400'
                      }`}
                      style={{
                        width: `${Math.min(100, (shelter.currentOccupancy / shelter.capacity) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                  <span>Medical: {shelter.medicalFacilities ? 'Yes' : 'First Aid'}</span>
                  <span className="text-slate-300">{shelter.contactNumber}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Severed Arteries */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold font-display text-white flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-orange-400" />
              Mountain Highway Blockages
            </h3>
            <span className="text-[10px] font-mono text-rose-400 font-bold">
              {roadblocks.length} Severe Cuts
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {roadblocks.map((rb) => (
              <div
                key={rb.id}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono flex flex-col gap-1"
              >
                <div className="flex justify-between items-center font-bold text-orange-300">
                  <span>{rb.roadName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {rb.severity}
                  </span>
                </div>
                <div className="text-slate-400 text-[11px]">Type: {rb.type} ({rb.sector})</div>
                <div className="text-[10px] text-slate-500">Clearance ETA: {rb.clearingEta}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
