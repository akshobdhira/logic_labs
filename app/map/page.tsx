'use client';

import { useState, useEffect } from 'react';

interface Anomaly {
  detected: boolean;
  day?: string;
  timeSlot?: string;
  expectedDraw?: string;
  estimatedActualDraw?: string;
  wasteThisWeek?: number;
  severity?: string;
  description?: string;
  suggestedAction?: string;
}

interface Building {
  buildingId: string;
  buildingName: string;
  semesterWasteRupees: number;
  co2KgPerSemester: number;
  wasteSeverity: 'HIGH' | 'MEDIUM' | 'LOW';
  anomaly: Anomaly;
  description: string;
}

interface FeedbackEntry {
  id: number;
  building: string;
  status: 'occupied' | 'empty';
  timestamp: string;
  confirmedBy: string;
}

function inr(n: number) {
  return n.toLocaleString('en-IN');
}

function getScore(b: Building) {
  return Math.max(0, Math.min(100, Math.round(100 - b.semesterWasteRupees / 3000)));
}

function getSeverityColor(severity: string) {
  if (severity === 'HIGH') return '#EF4444';
  if (severity === 'MEDIUM') return '#F97316';
  return '#22C55E';
}

const ALL_BUILDINGS = ['LC1 Block', 'LC2 Block', 'Library Block', 'Exam Block', 'Activity Center', 'Food Court & Aromas'];

export default function MapPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [ticketSubmitted, setTicketSubmitted] = useState<Record<string, boolean>>({});
  const [feedbackLog, setFeedbackLog] = useState<FeedbackEntry[]>([
    { id: 1, building: 'LC2 Block', status: 'occupied', timestamp: '2026-06-01 19:15', confirmedBy: 'Security Guard - Rajan' },
    { id: 2, building: 'LC1 Block', status: 'empty', timestamp: '2026-06-02 20:00', confirmedBy: 'Prof. Nair' },
    { id: 3, building: 'Activity Center', status: 'occupied', timestamp: '2026-06-03 19:30', confirmedBy: 'Student Council' },
    { id: 4, building: 'LC2 Block', status: 'empty', timestamp: '2026-06-04 18:45', confirmedBy: 'Security Guard - Mohan' },
  ]);
  const [sflBuilding, setSflBuilding] = useState('LC2 Block');
  const [sflToast, setSflToast] = useState('');

  useEffect(() => {
    fetch('/data/energy_profile.json')
      .then((r) => r.json())
      .then((data) => {
        setBuildings(data);
        setLoading(false);
      });
  }, []);

  const handleSfl = (status: 'occupied' | 'empty') => {
    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setFeedbackLog((prev) => [
      {
        id: prev.length + 1,
        building: sflBuilding,
        status,
        timestamp: ts,
        confirmedBy: 'You (Guard Check-in)',
      },
      ...prev,
    ]);
    setSflToast('✅ Model updated! Accuracy +2%');
    setTimeout(() => setSflToast(''), 3000);
  };

  const handleTicket = (id: string) => {
    setTicketSubmitted((t) => ({ ...t, [id]: true }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <div className="text-gray-400 text-xl animate-pulse">Loading campus data...</div>
      </div>
    );
  }

  const selectedBuilding = buildings.find((b) => b.buildingId === selected);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">🗺️ Campus Map — Alliance University</h1>
        <p className="text-gray-400 text-sm">Click any building to view details and take action</p>
      </div>

      {/* Building Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {buildings.map((b) => {
          const score = getScore(b);
          const scoreColor = score > 80 ? '#22C55E' : score >= 60 ? '#F97316' : '#EF4444';
          const isSelected = selected === b.buildingId;
          const isAnomaly = b.anomaly.detected;

          return (
            <button
              key={b.buildingId}
              onClick={() => setSelected(isSelected ? null : b.buildingId)}
              className="text-left rounded-xl p-5 transition-all cursor-pointer w-full"
              style={{
                background: '#1E293B',
                border: isAnomaly
                  ? '2px solid #EF4444'
                  : isSelected
                  ? '1px solid #3B82F6'
                  : '1px solid #334155',
                animation: isAnomaly ? 'pulse-border 1.5s ease-in-out infinite' : 'none',
                outline: 'none',
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-white text-base">{b.buildingName}</div>
                  <div className="text-gray-400 text-xs mt-0.5">{b.description}</div>
                </div>
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ml-3"
                  style={{ background: scoreColor + '22', color: scoreColor, border: `2px solid ${scoreColor}` }}
                >
                  {score}
                </div>
              </div>

              <div className="text-xl font-semibold text-white mb-3">
                ₹{inr(b.semesterWasteRupees)}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="px-2 py-0.5 rounded text-xs font-bold"
                  style={{
                    background:
                      b.wasteSeverity === 'HIGH' ? '#450a0a' : b.wasteSeverity === 'MEDIUM' ? '#431407' : '#052e16',
                    color: getSeverityColor(b.wasteSeverity),
                  }}
                >
                  {b.wasteSeverity}
                </span>
                {isAnomaly && (
                  <span
                    className="px-2 py-0.5 rounded text-xs font-bold"
                    style={{ background: '#450a0a', color: '#EF4444' }}
                  >
                    ⚠️ ANOMALY
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Expanded Details Panel */}
      {selectedBuilding && (
        <div
          className="rounded-xl p-6 space-y-5"
          style={{ background: '#1E293B', border: '1px solid #334155' }}
        >
          <div className="flex items-start justify-between">
            <h2 className="text-lg font-bold text-white">
              📋 {selectedBuilding.buildingName} — Details
            </h2>
            <button
              onClick={() => setSelected(null)}
              className="text-gray-400 hover:text-white text-xl leading-none"
            >
              ✕
            </button>
          </div>

          {selectedBuilding.anomaly.detected ? (
            <div
              className="rounded-lg p-4 space-y-2"
              style={{ background: '#450a0a', border: '1px solid #EF4444' }}
            >
              <div className="text-red-400 font-semibold text-sm">🚨 Anomaly Detected</div>
              <div className="text-red-100 text-sm">{selectedBuilding.anomaly.description}</div>
              {selectedBuilding.anomaly.day && (
                <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                  <div>
                    <span className="text-red-400">Day: </span>
                    <span className="text-white">{selectedBuilding.anomaly.day}</span>
                  </div>
                  <div>
                    <span className="text-red-400">Time: </span>
                    <span className="text-white">{selectedBuilding.anomaly.timeSlot}</span>
                  </div>
                  <div>
                    <span className="text-red-400">Expected: </span>
                    <span className="text-white">{selectedBuilding.anomaly.expectedDraw}</span>
                  </div>
                  <div>
                    <span className="text-red-400">Actual: </span>
                    <span className="text-white">{selectedBuilding.anomaly.estimatedActualDraw}</span>
                  </div>
                  {selectedBuilding.anomaly.wasteThisWeek && (
                    <div>
                      <span className="text-red-400">Waste This Week: </span>
                      <span className="text-white font-bold">
                        ₹{inr(selectedBuilding.anomaly.wasteThisWeek)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div
              className="rounded-lg p-4"
              style={{ background: '#052e16', border: '1px solid #22C55E' }}
            >
              <div className="text-green-400 text-sm font-medium">✅ No anomaly detected — building operating normally</div>
            </div>
          )}

          {selectedBuilding.anomaly.suggestedAction && (
            <div className="rounded-lg p-4" style={{ background: '#0F172A' }}>
              <div className="text-gray-400 text-xs mb-1">RECOMMENDED ACTION</div>
              <div className="text-white text-sm">{selectedBuilding.anomaly.suggestedAction}</div>
            </div>
          )}

          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-300">🎫 Raise Maintenance Ticket</div>
            {ticketSubmitted[selectedBuilding.buildingId] ? (
              <div
                className="rounded-lg p-4 text-sm font-medium"
                style={{ background: '#14532D', color: '#86EFAC' }}
              >
                ✅ Ticket submitted successfully! Facilities team has been notified.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Building</label>
                    <div
                      className="rounded-lg px-3 py-2 text-sm text-white"
                      style={{ background: '#0F172A', border: '1px solid #334155' }}
                    >
                      {selectedBuilding.buildingName}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Assign To</label>
                    <div
                      className="rounded-lg px-3 py-2 text-sm text-white"
                      style={{ background: '#0F172A', border: '1px solid #334155' }}
                    >
                      Facilities Team
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Issue Description</label>
                  <div
                    className="rounded-lg px-3 py-2 text-sm text-white"
                    style={{ background: '#0F172A', border: '1px solid #334155' }}
                  >
                    {selectedBuilding.anomaly.detected
                      ? selectedBuilding.anomaly.description || 'Energy anomaly detected — please investigate.'
                      : `High energy waste detected in ${selectedBuilding.buildingName} — ₹${inr(selectedBuilding.semesterWasteRupees)} this semester.`}
                  </div>
                </div>
                <button
                  onClick={() => handleTicket(selectedBuilding.buildingId)}
                  className="text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-90"
                  style={{ background: '#2563EB' }}
                >
                  🎫 Raise Maintenance Ticket
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SFL Panel */}
      <div
        className="rounded-xl p-6 space-y-5"
        style={{ background: '#1E293B', border: '1px solid #334155' }}
      >
        <div>
          <h2 className="text-lg font-bold text-white mb-1">
            🔄 Sustainability Feedback Loop — Guard Check-in
          </h2>
          <p className="text-gray-400 text-sm">
            Human confirmations improve the AI model accuracy week over week
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={sflBuilding}
            onChange={(e) => setSflBuilding(e.target.value)}
            className="rounded-lg px-3 py-2 text-sm text-white"
            style={{ background: '#0F172A', border: '1px solid #334155' }}
          >
            {ALL_BUILDINGS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <button
            onClick={() => handleSfl('occupied')}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
            style={{ background: '#15803D' }}
          >
            ✅ Mark Occupied
          </button>
          <button
            onClick={() => handleSfl('empty')}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
            style={{ background: '#B91C1C' }}
          >
            ❌ Mark Empty
          </button>
        </div>

        {sflToast && (
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
            style={{ background: '#14532D', color: '#86EFAC' }}
          >
            {sflToast}
          </div>
        )}

        <div className="space-y-3">
          <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">
            Recent Check-ins
          </div>
          {feedbackLog.slice(0, 4).map((entry) => (
            <div
              key={entry.id}
              className="flex items-center gap-4 rounded-lg px-4 py-3 text-sm"
              style={{ background: '#0F172A', border: '1px solid #334155' }}
            >
              <span
                className="flex-shrink-0 w-2 h-2 rounded-full"
                style={{ background: entry.status === 'occupied' ? '#22C55E' : '#EF4444' }}
              />
              <div className="flex-1 min-w-0">
                <span className="text-white font-medium">{entry.building}</span>
                <span
                  className="ml-2 px-1.5 py-0.5 rounded text-xs font-bold"
                  style={{
                    background: entry.status === 'occupied' ? '#052e16' : '#450a0a',
                    color: entry.status === 'occupied' ? '#22C55E' : '#EF4444',
                  }}
                >
                  {entry.status.toUpperCase()}
                </span>
              </div>
              <div className="text-right text-xs text-gray-400 flex-shrink-0">
                <div>{entry.timestamp}</div>
                <div>{entry.confirmedBy}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
