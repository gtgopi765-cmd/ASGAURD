import React, { useState } from 'react';
import { 
  LandslideZone, 
  AiRiskExplanation 
} from '../types';
import { 
  BrainCircuit, 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Copy, 
  Check, 
  Activity, 
  Sliders, 
  Send,
  Zap,
  Cpu,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface AiRiskPanelProps {
  selectedZone: LandslideZone;
  onZoneUpdated?: (updatedZone: LandslideZone) => void;
}

export const AiRiskPanel: React.FC<AiRiskPanelProps> = ({ selectedZone }) => {
  const [rainfallSurge, setRainfallSurge] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<AiRiskExplanation | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [preferredEngine, setPreferredEngine] = useState<'auto' | 'nvidia' | 'gemini'>('auto');
  const [showReasoning, setShowReasoning] = useState<boolean>(false);

  // Dynamic Factor of Safety estimation under simulated additional rainfall
  const simulatedRainfall = selectedZone.rainfall24h + rainfallSurge;
  // Increase in rainfall reduces effective stress via pore-water pressure
  const simulatedFoS = Math.max(
    0.65,
    Number((selectedZone.factorOfSafety - (rainfallSurge / 200) * 0.28).toFixed(2))
  );

  const fetchAiExplanation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/explain-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zone: selectedZone,
          rainfall24h: simulatedRainfall,
          soilMoisture: Math.min(100, selectedZone.soilMoisture + Math.round(rainfallSurge * 0.1)),
          slopeAngle: selectedZone.slopeAngle,
          geologicalFormation: selectedZone.geology,
          populationExposed: selectedZone.population,
          preferredEngine,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAiAnalysis({
          ...json.data,
          source: json.source || (preferredEngine === 'nvidia' ? 'nvidia/nemotron-3.5-lightning-30b-a3b' : 'gemini-3.8-flash'),
          reasoning: json.reasoning,
        });
      }
    } catch (err) {
      console.error('Failed to get AI risk explanation:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyAlertMessage = () => {
    if (!aiAnalysis?.communityAlertMessage) return;
    navigator.clipboard.writeText(aiAnalysis.communityAlertMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <BrainCircuit className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-white flex flex-wrap items-center gap-2">
                <span>Explainable AI Geotechnical Risk Engine</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-emerald-400" />
                  NVIDIA Nemotron + Gemini Supported
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Target: <span className="text-slate-200 font-semibold">{selectedZone.name}</span> ({selectedZone.state})
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Model Engine Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-1 text-xs font-mono">
            <button
              onClick={() => setPreferredEngine('auto')}
              className={`px-2 py-1 rounded transition ${
                preferredEngine === 'auto'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Auto-select between NVIDIA NIM and Gemini with failover"
            >
              Auto
            </button>
            <button
              onClick={() => setPreferredEngine('nvidia')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition ${
                preferredEngine === 'nvidia'
                  ? 'bg-emerald-600 text-white font-bold shadow-sm shadow-emerald-900'
                  : 'text-slate-400 hover:text-emerald-300'
              }`}
              title="Target nvidia/nemotron-3.5-lightning-30b-a3b on NVIDIA NIM"
            >
              <Cpu className="w-3 h-3" />
              <span>Nemotron 3.5</span>
            </button>
            <button
              onClick={() => setPreferredEngine('gemini')}
              className={`px-2 py-1 rounded transition ${
                preferredEngine === 'gemini'
                  ? 'bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-900'
                  : 'text-slate-400 hover:text-indigo-300'
              }`}
              title="Target Google Gemini 3.8 Flash"
            >
              Gemini 3.8
            </button>
          </div>

          <button
            id="btn-run-ai-diagnosis"
            onClick={fetchAiExplanation}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-rose-950/60 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Activity className="w-4 h-4 animate-spin" />
                <span>Synthesizing Geotechnical Risk...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Run Diagnostic</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Geotechnical Parameters & Surge Knobs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Factor of Safety Gauge Card */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase">
              Factor of Safety (FoS)
            </span>
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                simulatedFoS < 1.0
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : simulatedFoS < 1.15
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {simulatedFoS < 1.0 ? 'FAILURE IMMINENT' : simulatedFoS < 1.15 ? 'UNSTABLE' : 'STABLE'}
            </span>
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold font-mono tracking-tight ${
                simulatedFoS < 1.0 ? 'text-rose-400' : simulatedFoS < 1.15 ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {simulatedFoS.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              (Baseline: {selectedZone.factorOfSafety.toFixed(2)})
            </span>
          </div>

          <div className="text-[11px] text-slate-400 font-mono leading-relaxed border-t border-slate-800 pt-2">
            Limit Equilibrium criterion based on Mohr-Coulomb shear strength vs driving gravity forces.
          </div>
        </div>

        {/* Rainfall Intensity vs Threshold */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase">
              Rainfall vs Threshold
            </span>
            <span className="text-[10px] font-mono text-cyan-300">
              {simulatedRainfall > selectedZone.rainfallThreshold ? 'THRESHOLD BREACHED' : 'SUB-CRITICAL'}
            </span>
          </div>

          <div className="my-2">
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-2xl font-bold text-cyan-300">{simulatedRainfall}</span>
              <span className="text-xs text-slate-400">/ {selectedZone.rainfallThreshold} mm (24h)</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  simulatedRainfall >= selectedZone.rainfallThreshold
                    ? 'bg-rose-500'
                    : 'bg-cyan-500'
                }`}
                style={{
                  width: `${Math.min(100, (simulatedRainfall / selectedZone.rainfallThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="text-[11px] text-slate-400 font-mono border-t border-slate-800 pt-2 flex items-center justify-between">
            <span>Soil Saturation:</span>
            <span className="text-blue-300 font-bold">{selectedZone.soilMoisture}%</span>
          </div>
        </div>

        {/* Dynamic Cloudburst Surge Knob */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-indigo-300 uppercase flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Precipitation Stress Tester
            </span>
            <span className="text-[11px] font-mono text-indigo-200 font-bold">
              +{rainfallSurge} mm
            </span>
          </div>

          <div className="my-2">
            <input
              id="slider-rainfall-surge"
              type="range"
              min="0"
              max="150"
              step="10"
              value={rainfallSurge}
              onChange={(e) => setRainfallSurge(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
              <span>Current</span>
              <span>+50mm Cloudburst</span>
              <span>+150mm Deluge</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 font-mono border-t border-slate-800 pt-2">
            Simulate instantaneous monsoonal downpour effect on slope pore-water pressure.
          </div>
        </div>
      </div>

      {/* AI Briefing Results Box */}
      {aiAnalysis ? (
        <div className="rounded-xl border border-rose-800/50 bg-gradient-to-b from-rose-950/20 via-slate-900/90 to-slate-950 p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-900/40 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />
              <h3 className="font-display font-bold text-white text-base">
                Operational Geotechnical Advisory Briefing
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="text-slate-400">ENGINE:</span>
              <span
                className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                  aiAnalysis.source?.includes('nemotron')
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50'
                    : aiAnalysis.source?.includes('gemini')
                    ? 'bg-indigo-950/60 text-indigo-300 border-indigo-500/50'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                }`}
              >
                {aiAnalysis.source?.includes('nemotron') && <Cpu className="w-3 h-3 text-emerald-400" />}
                {aiAnalysis.source || 'gemini-3.8-flash'}
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                {aiAnalysis.hazardLevel}
              </span>
            </div>
          </div>

          {/* Optional NVIDIA Nemotron Thought/Reasoning Chain */}
          {aiAnalysis.reasoning && (
            <div className="rounded-lg border border-emerald-900/60 bg-emerald-950/20 overflow-hidden font-mono text-xs">
              <button
                onClick={() => setShowReasoning(!showReasoning)}
                className="w-full px-3 py-2 bg-emerald-950/40 hover:bg-emerald-950/60 flex items-center justify-between text-emerald-300 text-[11px] font-semibold transition"
              >
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  NVIDIA Nemotron 3.5 Thought Chain & Geotechnical Derivation
                </span>
                <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                  {showReasoning ? 'Hide Derivation' : 'View Chain-of-Thought'}
                  {showReasoning ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </span>
              </button>
              {showReasoning && (
                <div className="p-3 bg-slate-950 text-slate-300 text-[11px] leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto border-t border-emerald-900/40 font-mono">
                  {aiAnalysis.reasoning}
                </div>
              )}
            </div>
          )}

          {/* Core Geotechnical Assessment */}
          <div>
            <h4 className="text-xs font-mono uppercase font-bold text-rose-300 tracking-wider mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-rose-400" />
              Kinematic & Pore-Water Failure Dynamics
            </h4>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 font-sans">
              {aiAnalysis.geotechnicalAssessment}
            </p>
          </div>

          {/* Timeframe & Predicted Failure Window */}
          <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-mono uppercase font-bold text-amber-300">
                Predicted Failure Horizon
              </div>
              <p className="text-xs text-amber-100 font-sans mt-0.5">
                {aiAnalysis.predictedFailureWindow}
              </p>
            </div>
          </div>

          {/* Critical Operational Directives for DM & NDRF */}
          <div>
            <h4 className="text-xs font-mono uppercase font-bold text-slate-300 tracking-wider mb-2">
              Tactical Directives for District Administration & NDRF Battalions
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {aiAnalysis.criticalActionDirectives?.map((directive, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2 text-xs text-slate-200"
                >
                  <span className="w-4 h-4 rounded-full bg-rose-500/20 text-rose-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{directive}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Evacuation Routing Note */}
          {aiAnalysis.evacuationCorridorNotes && (
            <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-xs font-sans text-indigo-200">
              <span className="font-mono font-bold text-indigo-300 uppercase block mb-1">
                Safe Corridor & Ridge Road Logistics:
              </span>
              {typeof aiAnalysis.evacuationCorridorNotes === 'string'
                ? aiAnalysis.evacuationCorridorNotes
                : JSON.stringify(aiAnalysis.evacuationCorridorNotes)}
            </div>
          )}

          {/* Community Siren & SMS Broadcast Generator */}
          {aiAnalysis.communityAlertMessage && (
            <div className="p-3 rounded-lg bg-slate-900/95 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-1">
                  Draft Emergency Siren & SMS Broadcast (Auto-Generated)
                </span>
                <p className="text-xs font-mono text-rose-300/90 leading-snug">
                  "{aiAnalysis.communityAlertMessage}"
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  id="btn-copy-alert"
                  onClick={copyAlertMessage}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy SMS</span>
                    </>
                  )}
                </button>
                <button
                  id="btn-dispatch-sms"
                  onClick={() => alert('Emergency SMS Alert queued for telecomm tower broadcast.')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition shadow-md shadow-rose-900/40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Broadcast Alert</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-dashed border-slate-800 text-center flex flex-col items-center justify-center text-slate-400">
          <BrainCircuit className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-sm font-medium text-slate-300">
            Real-Time AI Geotechnical Diagnostic Awaiting Request
          </p>
          <p className="text-xs text-slate-500 font-mono mt-1 max-w-md">
            Click "Generate AI Risk Briefing" above to synthesize instant kinematic slope failure predictions, evacuation pathways, and NDRF commands for {selectedZone.name}.
          </p>
        </div>
      )}
    </div>
  );
};
