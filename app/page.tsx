'use client';

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

interface Anomaly {
  detected: boolean;
  description?: string;
  suggestedAction?: string;
  wasteThisWeek?: number;
}

interface Building {
  buildingId: string;
  buildingName: string;
  semesterWasteRupees: number;
  co2KgPerSemester: number;
  wasteSeverity: 'HIGH' | 'MEDIUM' | 'LOW';
  anomaly: Anomaly;
}

interface WeeklyTrend {
  week: string;
  totalWasteRupees: number;
}

interface Summary {
  totalWasteRupees: number;
  totalWasteKwh: number;
  totalCo2Kg: number;
  treesEquivalent: number;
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

export default function DashboardPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [weeklyTrend, setWeeklyTrend] = useState<WeeklyTrend[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    Promise.all([
      fetch('/data/energy_profile.json').then((r) => r.json()),
      fetch('/data/weekly_trend.json').then((r) => r.json()),
      fetch('/data/summary.json').then((r) => r.json()),
    ]).then(([b, w, s]) => {
      setBuildings(b);
      setWeeklyTrend(w);
      setSummary(s);
      setLoading(false);
    });
  }, []);

  const raiseTicket = (id: string) => {
    setTickets((t) => ({ ...t, [id]: true }));
    setTimeout(() => setTickets((t) => ({ ...t, [id]: false })), 4000);
  };

  if (loading) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ minHeight: '60vh' }}
      >
        <div className="text-gray-400 text-xl animate-pulse">
          Loading campus data...
        </div>
      </div>
    );
  }

  const actionBuildings = buildings.filter(
    (b) => b.wasteSeverity === 'HIGH' || b.wasteSeverity === 'MEDIUM'
  );
  const sortedByScore = [...buildings].sort((a, b) => getScore(a) - getScore(b));

  const barChartData = buildings.map((b) => ({
    name: b.buildingId,
    waste: b.semesterWasteRupees,
    severity: b.wasteSeverity,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* ── Hero ── */}
      <section className="text-center py-6">
        <div
          className="font-bold text-red-400"
          style={{ fontSize: '5rem', lineHeight: 1.05 }}
        >
          ₹{inr(summary?.totalWasteRupees ?? 319910)}
        </div>
        <p className="text-gray-400 text-lg mt-3 mb-10">
          Estimated energy waste this semester — Alliance University
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          {[
            { label: 'Total kWh', value: inr(summary?.totalWasteKwh ?? 39988) },
            { label: 'CO₂ kg', value: inr(summary?.totalCo2Kg ?? 32791) },
            { label: 'Trees needed', value: inr(summary?.treesEquivalent ?? 1562) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl px-10 py-6 min-w-[170px]"
              style={{ background: '#1E293B', border: '1px solid #334155' }}
            >
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI Action Engine ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-5">
          🤖 AI Action Engine — Predicted Waste &amp; Recommended Actions
        </h2>
        <div className="space-y-4">
          {actionBuildings.map((b) => {
            const borderColor = b.wasteSeverity === 'HIGH' ? '#EF4444' : '#F97316';
            const savings = Math.round(b.semesterWasteRupees * 0.35);
            const carbonReduction = Math.round(b.co2KgPerSemester * 0.35);
            return (
              <div
                key={b.buildingId}
                className="rounded-xl p-5"
                style={{
                  background: '#1E293B',
                  border: '1px solid #334155',
                  borderLeft: `4px solid ${borderColor}`,
                }}
              >
                <div className="font-semibold text-white text-base mb-1">
                  ⚠️ {b.buildingName} is predicted to waste ₹{inr(b.semesterWasteRupees)} this semester
                </div>
                <div className="text-gray-400 text-sm mb-4">
                  {b.anomaly.detected && b.anomaly.description
                    ? b.anomaly.description
                    : 'Energy consumption exceeds expected baseline during non-occupancy hours'}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm mb-4">
                  <div
                    className="rounded-lg p-3"
                    style={{ background: '#0F172A' }}
                  >
                    <span className="text-gray-400">→ Recommended Action: </span>
                    <span className="text-white">
                      {b.anomaly.detected && b.anomaly.suggestedAction
                        ? b.anomaly.suggestedAction
                        : 'Implement occupancy-based HVAC controls and schedule automated shutoff'}
                    </span>
                  </div>
                  <div
                    className="rounded-lg p-3"
                    style={{ background: '#0F172A' }}
                  >
                    <span className="text-gray-400">→ Expected Savings: </span>
                    <span className="text-green-400 font-semibold">
                      ₹{inr(savings)}
                    </span>
                  </div>
                  <div
                    className="rounded-lg p-3"
                    style={{ background: '#0F172A' }}
                  >
                    <span className="text-gray-400">→ Carbon Reduction: </span>
                    <span className="text-blue-400 font-semibold">
                      {inr(carbonReduction)} kg CO₂
                    </span>
                  </div>
                </div>
                {tickets[b.buildingId] ? (
                  <div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
                    style={{ background: '#14532D', color: '#86EFAC' }}
                  >
                    ✅ Ticket raised! Facilities team notified.
                  </div>
                ) : (
                  <button
                    onClick={() => raiseTicket(b.buildingId)}
                    className="text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-90"
                    style={{ background: '#2563EB' }}
                  >
                    🎫 Raise Ticket
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Leaderboard ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-5">
          🏆 Building Energy Scores
        </h2>
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: '#1E293B', border: '1px solid #334155' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr style={{ borderBottom: '1px solid #334155' }}>
                  {['Building', 'Score', 'Waste This Semester', 'Severity'].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left text-gray-400 text-sm font-medium px-6 py-3"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {sortedByScore.map((b, i) => {
                  const score = getScore(b);
                  const scoreColor =
                    score > 80 ? '#22C55E' : score >= 60 ? '#F97316' : '#EF4444';
                  const sevBg =
                    b.wasteSeverity === 'HIGH'
                      ? '#450a0a'
                      : b.wasteSeverity === 'MEDIUM'
                      ? '#431407'
                      : '#052e16';
                  return (
                    <tr
                      key={b.buildingId}
                      style={{
                        borderBottom:
                          i < sortedByScore.length - 1
                            ? '1px solid #334155'
                            : 'none',
                      }}
                    >
                      <td className="px-6 py-4 text-white font-medium">
                        {b.buildingName}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex-1 rounded-full h-2"
                            style={{
                              background: '#334155',
                              maxWidth: '100px',
                            }}
                          >
                            <div
                              className="h-2 rounded-full"
                              style={{
                                width: `${score}%`,
                                background: scoreColor,
                              }}
                            />
                          </div>
                          <span
                            className="text-sm font-semibold w-8"
                            style={{ color: scoreColor }}
                          >
                            {score}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        ₹{inr(b.semesterWasteRupees)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="px-2 py-1 rounded text-xs font-bold"
                          style={{
                            background: sevBg,
                            color: getSeverityColor(b.wasteSeverity),
                          }}
                        >
                          {b.wasteSeverity}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Charts ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-5">📊 Energy Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="rounded-xl p-5"
            style={{ background: '#1E293B', border: '1px solid #334155' }}
          >
            <h3 className="text-gray-300 text-sm font-medium mb-4">
              Building Waste (₹ this semester)
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={barChartData}
                margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: 'white',
                  }}
                  formatter={(value) => [
                    `₹${inr(Number(value ?? 0))}`,
                    'Waste',
                  ]}
                />
                <Bar dataKey="waste" radius={[4, 4, 0, 0]}>
                  {barChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getSeverityColor(entry.severity)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className="rounded-xl p-5"
            style={{ background: '#1E293B', border: '1px solid #334155' }}
          >
            <h3 className="text-gray-300 text-sm font-medium mb-4">
              Weekly Waste Trend (₹)
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart
                data={weeklyTrend}
                margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="week"
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: 'white',
                  }}
                  formatter={(value) => [
                    `₹${inr(Number(value ?? 0))}`,
                    'Waste',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="totalWasteRupees"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  dot={{ fill: '#3B82F6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
