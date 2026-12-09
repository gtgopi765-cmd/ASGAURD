import React from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { HOURLY_RAINFALL_TREND } from '../data/mockData';
import { LandslideZone } from '../types';
import { CloudRain, Activity, Gauge, TrendingUp } from 'lucide-react';

interface TelemetryChartsProps {
  zones: LandslideZone[];
}

export const TelemetryCharts: React.FC<TelemetryChartsProps> = ({ zones }) => {
  // Sort zones by displacement rate
  const displacementData = zones.map((z) => ({
    name: z.name.split(' ')[0] + ' (' + z.state.slice(0, 3) + ')',
    rate: z.displacementRate,
    level: z.riskLevel,
  }));

  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Sensor Telemetry & Hydrological Thresholds
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Automated Weather Station (AWS), InSAR Satellite Creep & Piezometer Matrix
          </p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-800/40">
          Sync Rate: 10s Live
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: Cumulative Rainfall vs Dynamic Failure Threshold */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-display text-slate-200 flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-cyan-400" />
              Precipitation Ingress vs Failure Threshold
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
              Critical Line: 140 mm
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_RAINFALL_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={11} fontFamily="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <ReferenceLine y={140} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: 'TRIGGER THRESHOLD', fill: '#f43f5e', fontSize: 10 }} />
                <Area type="monotone" dataKey="cumulative" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#precipGradient)" name="Cumulative (mm)" />
                <Line type="monotone" dataKey="rainfall" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} name="Hourly Rate (mm/h)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Peak Hourly Surge: 38.4 mm/h at 15:00 IST</span>
            <span className="text-rose-400 font-bold">155% Above Baseline</span>
          </div>
        </div>

        {/* Chart 2: Soil Moisture Saturation vs Pore Pressure */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-display text-slate-200 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-blue-400" />
              Sub-Surface Soil Moisture & Pore Pressure Saturation
            </h3>
            <span className="text-[10px] font-mono text-amber-300">
              Liquefaction Hazard &gt; 85%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_RAINFALL_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="satGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.7} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} fontFamily="monospace" />
                <YAxis domain={[50, 100]} stroke="#64748b" fontSize={11} fontFamily="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <ReferenceLine y={85} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'PORE-PRESSURE THRESHOLD (85%)', fill: '#f59e0b', fontSize: 10 }} />
                <Area type="monotone" dataKey="soilSat" stroke="#60a5fa" strokeWidth={2} fillOpacity={1} fill="url(#satGradient)" name="Moisture Saturation (%)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Current Matrix Saturation: 94% (Near Saturated Slurry)</span>
            <span className="text-rose-400 font-bold">Unstable Friction Angle</span>
          </div>
        </div>

        {/* Chart 3: Slope Surface Creep Velocity (Extensometers & InSAR) */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-display text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              Surface Displacement Creep Velocity Across Monitored Corridors (mm/day)
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Sentinel-1 DInSAR & GNSS Pylons
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displacementData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={11} fontFamily="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <ReferenceLine y={10} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'CRITICAL ACCELERATION (10mm/day)', fill: '#f43f5e', fontSize: 10 }} />
                <Bar dataKey="rate" fill="#a855f7" radius={[4, 4, 0, 0]} name="Displacement Rate (mm/day)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[11px] text-slate-400 font-mono border-t border-slate-800/80 pt-2 flex flex-wrap items-center justify-between gap-2">
            <span>Sikkim NH-10 & Haflong Hill sectors exhibit tertiary accelerated creep preceding catastrophic shear rupture.</span>
            <span className="text-slate-300 font-semibold">Sensor Source: GSI Automatic In-Place Inclinometers</span>
          </div>
        </div>
      </div>
    </div>
  );
};
