import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  AlertTriangle, 
  Send, 
  Compass, 
  Camera, 
  CheckCircle2 
} from 'lucide-react';
import { FieldReport } from '../types';

interface FieldReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (report: FieldReport) => void;
}

export const FieldReportModal: React.FC<FieldReportModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
}) => {
  const [reporterName, setReporterName] = useState('');
  const [role, setRole] = useState('SDRF Ground Unit');
  const [locationName, setLocationName] = useState('');
  const [lat, setLat] = useState<number>(27.05);
  const [lng, setLng] = useState<number>(88.48);
  const [observedAnomaly, setObservedAnomaly] = useState<FieldReport['observedAnomaly']>('Tension Cracks');
  const [severity, setSeverity] = useState<FieldReport['severity']>('HIGH');
  const [notes, setNotes] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);

  if (!isOpen) return null;

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(4)));
        setLng(Number(pos.coords.longitude.toFixed(4)));
        setGpsLoading(false);
      },
      (err) => {
        console.warn('GPS error, using regional defaults:', err);
        // Default to Northeast coordinate if permission denied
        setLat(27.185);
        setLng(88.512);
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName || !notes) {
      alert('Please fill out the location and field observation notes.');
      return;
    }

    const newReport: FieldReport = {
      id: `fr-${Date.now()}`,
      reporterName: reporterName.trim() || 'Anonymous Patrol Officer',
      role,
      locationName,
      lat,
      lng,
      observedAnomaly,
      severity,
      notes,
      timestamp: 'Just now',
      verified: true,
    };

    onSubmitReport(newReport);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-950 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-950/95 backdrop-blur z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-white">
                Log Ground Field Incident Report
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Crowdsourced & Ranger slope creep observation uplink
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Reporter Name
              </label>
              <input
                type="text"
                placeholder="e.g. Havildar P. Gogoi"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Agency / Agency Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              >
                <option>SDRF Ground Unit</option>
                <option>NDRF 1st / 12th Battalion</option>
                <option>Border Roads Organisation (BRO)</option>
                <option>State PWD Hill Roads</option>
                <option>Forest & Environment Ranger</option>
                <option>Village Disaster Management Committee</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
              Exact Landmark / Highway Milepost
            </label>
            <input
              type="text"
              placeholder="e.g. NH-10 Birik Dara culvert near km 28"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              required
            />
          </div>

          {/* GPS Coordinates */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                Geotag Coordinates (WGS84)
              </span>
              <button
                type="button"
                onClick={handleGetGps}
                disabled={gpsLoading}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-mono transition flex items-center gap-1"
              >
                <Compass className={`w-3 h-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                <span>{gpsLoading ? 'Acquiring...' : 'Detect My Location'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-slate-400 font-mono">Latitude:</span>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-mono">Longitude:</span>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-xs font-mono text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Observed Anomaly & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Visual Geological Anomaly
              </label>
              <select
                value={observedAnomaly}
                onChange={(e) => setObservedAnomaly(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              >
                <option>Tension Cracks</option>
                <option>Tilted Trees / Poles</option>
                <option>New Water Springs</option>
                <option>Small Rockfalls</option>
                <option>Rapid Debris Slide</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Urgency Rating
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
              >
                <option value="CRITICAL">CRITICAL (Active Motion / Evacuate)</option>
                <option value="HIGH">HIGH (Imminent Hazard)</option>
                <option value="MODERATE">MODERATE (Warning Signs)</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
              Field Observations & Retaining Wall Condition
            </label>
            <textarea
              rows={3}
              placeholder="e.g. 10cm crack propagation along road crown. Muddy discharge from slope toe. Boulders rattling down slope."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-sans focus:border-rose-500 focus:outline-none"
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 transition"
          >
            <Send className="w-4 h-4" />
            <span>Transmit Incident to ASGAURD Central Grid</span>
          </button>
        </form>
      </div>
    </div>
  );
};
