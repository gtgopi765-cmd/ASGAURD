import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  AlertOctagon, 
  CloudLightning, 
  Activity, 
  Truck, 
  ShieldAlert, 
  MapPin,
  CheckCircle,
  Cpu 
} from 'lucide-react';
import { ScenarioResult } from '../types';

interface ScenarioSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScenarioSimulatorModal: React.FC<ScenarioSimulatorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [scenarioType, setScenarioType] = useState('Severe Cloudburst (200mm/6hr)');
  const [region, setRegion] = useState('Sikkim - Teesta River Basin');
  const [rainfallIncrease, setRainfallIncrease] = useState(140);
  const [seismicMagnitude, setSeismicMagnitude] = useState(5.6);
  const [isSeismicActive, setIsSeismicActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [preferredEngine, setPreferredEngine] = useState<'auto' | 'nvidia' | 'gemini'>('auto');

  if (!isOpen) return null;

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/simulate-scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioType,
          targetedRegion: region,
          rainfallIncrease,
          seismicMagnitude: isSeismicActive ? seismicMagnitude : undefined,
          durationHours: 6,
          preferredEngine,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setResult({
          ...data.data,
          source: data.source || (preferredEngine === 'nvidia' ? 'nvidia/nemotron-3.5-lightning-30b-a3b' : 'gemini-3.8-flash'),
        });
      }
    } catch (err) {
      console.error('Scenario simulation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-950 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-950/95 backdrop-blur z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <CloudLightning className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-white">
                Multi-Hazard Scenario Disaster Simulator
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Predict cascading slope failures, road severed points & relief logistics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 flex flex-col gap-4">
          {/* Preset scenarios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                Disaster Event Archetype
              </label>
              <select
                value={scenarioType}
                onChange={(e) => setScenarioType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              >
                <option>Severe Cloudburst (200mm/6hr)</option>
                <option>Prolonged 7-Day Monsoon Deluge</option>
                <option>Indo-Burma Tectonic Fault Tremor + Rain</option>
                <option>Glacial Lake Outburst Flash Flood (GLOF) Surge</option>
                <option>Rapid Toe-Erosion & Highway Widening Failure</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                Target Mountain Sector
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              >
                <option>Sikkim - Teesta River Basin (NH-10)</option>
                <option>Assam - Dima Hasao & Jatinga Valley</option>
                <option>Nagaland - Kohima-Imphal Artery (NH-29)</option>
                <option>Mizoram - Aizawl City Ridge Escarpment</option>
                <option>Meghalaya - Cherrapunji/Sohra Scarp</option>
                <option>Arunachal - Kameng & Tawang Border Passes</option>
              </select>
            </div>
          </div>

          {/* Knobs */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col gap-3">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-300 font-bold">Additional Precip Surge:</span>
                <span className="text-cyan-400 font-bold">+{rainfallIncrease} mm in 6 hours</span>
              </div>
              <input
                type="range"
                min="40"
                max="250"
                step="10"
                value={rainfallIncrease}
                onChange={(e) => setRainfallIncrease(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300 mb-2">
                <input
                  type="checkbox"
                  checked={isSeismicActive}
                  onChange={(e) => setIsSeismicActive(e.target.checked)}
                  className="accent-rose-500 rounded"
                />
                <span>Include Concurrent Seismic Ground Vibration</span>
              </label>

              {isSeismicActive && (
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-400">Earthquake Magnitude:</span>
                    <span className="text-rose-400 font-bold">{seismicMagnitude} ML Richter</span>
                  </div>
                  <input
                    type="range"
                    min="4.0"
                    max="7.2"
                    step="0.2"
                    value={seismicMagnitude}
                    onChange={(e) => setSeismicMagnitude(Number(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Model Engine Selector */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono">
            <span className="text-slate-400 font-bold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Inference Engine:
            </span>
            <div className="flex items-center bg-slate-950 border border-slate-700 rounded-lg p-0.5">
              <button
                onClick={() => setPreferredEngine('auto')}
                className={`px-2 py-1 rounded transition text-xs ${
                  preferredEngine === 'auto'
                    ? 'bg-slate-800 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Auto
              </button>
              <button
                onClick={() => setPreferredEngine('nvidia')}
                className={`px-2 py-1 rounded flex items-center gap-1 transition text-xs ${
                  preferredEngine === 'nvidia'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-400 hover:text-emerald-300'
                }`}
              >
                <Cpu className="w-3 h-3" />
                <span>Nemotron 3.5</span>
              </button>
              <button
                onClick={() => setPreferredEngine('gemini')}
                className={`px-2 py-1 rounded transition text-xs ${
                  preferredEngine === 'gemini'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-indigo-300'
                }`}
              >
                Gemini 3.8
              </button>
            </div>
          </div>

          {/* Trigger Button */}
          <button
            id="btn-execute-simulation"
            onClick={runSimulation}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-rose-600 to-amber-600 hover:opacity-90 text-white font-mono text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/60 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <Activity className="w-4 h-4 animate-spin" />
                <span>Computing Hydro-Geological Cascading Simulation...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Execute Disaster Simulation</span>
              </>
            )}
          </button>

          {/* Simulation Output */}
          {result && (
            <div className="p-4 rounded-xl bg-slate-900 border border-indigo-700/50 flex flex-col gap-3.5 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-mono uppercase font-bold text-indigo-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  Simulation Impact Assessment
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${
                    result.source?.includes('nemotron')
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50'
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}
                >
                  {result.source?.includes('nemotron') && <Cpu className="w-3 h-3 text-emerald-400" />}
                  {result.source || 'gemini-3.8-flash'}
                </span>
              </div>

              {/* Stat Counters */}
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/40">
                  <div className="text-[10px] font-mono uppercase text-rose-300/80">
                    Predicted Slope Failures
                  </div>
                  <div className="text-2xl font-black font-mono text-rose-300 mt-0.5">
                    ~{result.estimatedLandslideCount}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/40">
                  <div className="text-[10px] font-mono uppercase text-amber-300/80">
                    Settlements In Hazard Path
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-300 mt-0.5">
                    {result.vulnerableSettlementCount} Villages
                  </div>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
                {result.simulationSummary}
              </div>

              {/* Severed Highway Corridors */}
              <div>
                <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block mb-1">
                  Severed Mountain Transport Arteries:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {result.criticalRoadblocks?.map((road, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded bg-orange-950/40 text-orange-300 border border-orange-800/60 text-[11px] font-mono flex items-center gap-1"
                    >
                      <AlertOctagon className="w-3 h-3 text-orange-400" />
                      {road}
                    </span>
                  ))}
                </div>
              </div>

              {/* Relief Logistics Strategy */}
              <div>
                <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block mb-1">
                  NDRF & Armed Forces Immediate Deployment Protocol:
                </span>
                <div className="flex flex-col gap-1.5">
                  {result.reliefSupplyStrategy?.map((strat, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2"
                    >
                      <Truck className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{strat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
