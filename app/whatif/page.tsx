'use client';

import { useState, useEffect } from 'react';

interface Scenario {
  id: number;
  scenario: string;
  building: string;
  description: string;
  annualSavingsRupees: number;
  co2ReductionKgPerYear: number;
  treesEquivalent: number;
  feasibility: 'Easy' | 'Medium' | 'Hard';
  implementationTime: string;
  investmentRequired: number;
  paybackPeriod: string;
  steps: string[];
}

interface BuildingData {
  buildingId: string;
  buildingName: string;
  acCount?: number;
}

function inr(n: number) {
  return n.toLocaleString('en-IN');
}

const feasibilityColor = {
  Easy: '#22C55E',
  Medium: '#F97316',
  Hard: '#EF4444',
};

const feasibilityBg = {
  Easy: '#052e16',
  Medium: '#431407',
  Hard: '#450a0a',
};

function AnimatedBar({ target }: { target: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(Math.min(100, (target / 100000) * 100)), 100);
    return () => clearTimeout(t);
  }, [target]);
  return (
    <div className="rounded-full h-3" style={{ background: '#334155' }}>
      <div
        className="h-3 rounded-full"
        style={{
          width: `${width}%`,
          background: 'linear-gradient(90deg, #22C55E, #3B82F6)',
          transition: 'width 1.2s ease-in-out',
        }}
      />
    </div>
  );
}

export default function WhatIfPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [buildings, setBuildings] = useState<BuildingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeScenario, setActiveScenario] = useState<number | null>(null);

  // Custom simulator state
  const [simBuilding, setSimBuilding] = useState('');
  const [acHours, setAcHours] = useState(3);
  const [simResult, setSimResult] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/data/whatif_scenarios.json').then((r) => r.json()),
      fetch('/data/buildings.json').then((r) => r.json()),
    ]).then(([s, b]) => {
      setScenarios(s);
      setBuildings(b);
      setSimBuilding(b[0]?.buildingName ?? '');
      setLoading(false);
    });
  }, []);

  const selectedBuildingData = buildings.find((b) => b.buildingName === simBuilding);
  const acCount = selectedBuildingData?.acCount ?? 10;
  const liveCalc = Math.round(acHours * acCount * 1.75 * 8 * 180);

  const runSim = () => setSimResult(liveCalc);

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <div className="text-gray-400 text-xl animate-pulse">Loading scenarios...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">🔮 What-If Simulator</h1>
        <p className="text-gray-400 text-sm">Predict savings before making decisions</p>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {scenarios.map((s) => {
          const isActive = activeScenario === s.id;
          return (
            <div key={s.id} className="space-y-0">
              <div
                className="rounded-xl p-5"
                style={{
                  background: '#1E293B',
                  border: isActive ? '1px solid #3B82F6' : '1px solid #334155',
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white text-sm leading-snug">{s.scenario}</div>
                    <div className="text-gray-400 text-xs mt-1">{s.description}</div>
                  </div>
                  <span
                    className="flex-shrink-0 ml-3 px-2 py-0.5 rounded text-xs font-bold"
                    style={{
                      background: feasibilityBg[s.feasibility],
                      color: feasibilityColor[s.feasibility],
                    }}
                  >
                    {s.feasibility}
                  </span>
                </div>

                <div className="text-2xl font-bold mb-4" style={{ color: '#22C55E' }}>
                  ₹{inr(s.annualSavingsRupees)}/yr
                </div>

                <button
                  onClick={() => setActiveScenario(isActive ? null : s.id)}
                  className="w-full py-2 rounded-lg text-sm font-medium text-white transition-colors hover:opacity-90"
                  style={{ background: isActive ? '#1d4ed8' : '#2563EB' }}
                >
                  {isActive ? '▼ Hide Results' : '▶ Run Simulation'}
                </button>
              </div>

              {/* Results Panel */}
              {isActive && (
                <div
                  className="rounded-b-xl p-5 space-y-4"
                  style={{
                    background: '#0F172A',
                    border: '1px solid #3B82F6',
                    borderTop: 'none',
                    marginTop: '-1px',
                  }}
                >
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                      <span>Annual Savings</span>
                      <span className="text-green-400 font-semibold">₹{inr(s.annualSavingsRupees)}</span>
                    </div>
                    <AnimatedBar target={s.annualSavingsRupees} />
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div
                      className="rounded-lg p-3"
                      style={{ background: '#1E293B' }}
                    >
                      <div className="text-green-400 font-bold text-sm">
                        ₹{inr(s.annualSavingsRupees * 5)}
                      </div>
                      <div className="text-gray-400 text-xs mt-0.5">Over 5 years</div>
                    </div>
                    <div
                      className="rounded-lg p-3"
                      style={{ background: '#1E293B' }}
                    >
                      <div className="text-blue-400 font-bold text-sm">
                        {inr(s.co2ReductionKgPerYear)} kg
                      </div>
                      <div className="text-gray-400 text-xs mt-0.5">CO₂/year</div>
                    </div>
                    <div
                      className="rounded-lg p-3"
                      style={{ background: '#1E293B' }}
                    >
                      <div className="text-emerald-400 font-bold text-sm">
                        {s.treesEquivalent} trees
                      </div>
                      <div className="text-gray-400 text-xs mt-0.5">Equivalent</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">
                      Implementation Steps
                    </div>
                    <ol className="space-y-1.5">
                      {s.steps.map((step, i) => (
                        <li key={i} className="flex gap-2 text-xs text-gray-300">
                          <span
                            className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{ background: '#1E293B', color: '#3B82F6' }}
                          >
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-400">Feasibility:</span>
                    <span
                      className="px-2 py-0.5 rounded font-bold"
                      style={{
                        background: feasibilityBg[s.feasibility],
                        color: feasibilityColor[s.feasibility],
                      }}
                    >
                      {s.feasibility}
                    </span>
                    <span className="text-gray-400 ml-2">Time: {s.implementationTime}</span>
                    <span className="text-gray-400 ml-2">Investment: ₹{inr(s.investmentRequired)}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Custom Simulator */}
      <div
        className="rounded-xl p-6 space-y-6"
        style={{ background: '#1E293B', border: '1px solid #334155' }}
      >
        <div>
          <h2 className="text-lg font-bold text-white mb-1">🛠️ Build Your Own Scenario</h2>
          <p className="text-gray-400 text-sm">Customize parameters and calculate potential savings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">Select Building</label>
              <select
                value={simBuilding}
                onChange={(e) => setSimBuilding(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm text-white"
                style={{ background: '#0F172A', border: '1px solid #334155' }}
              >
                {buildings.map((b) => (
                  <option key={b.buildingId} value={b.buildingName}>
                    {b.buildingName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-2">
                Reduce AC hours by{' '}
                <span className="text-white font-semibold">{acHours} hours/day</span>
              </label>
              <input
                type="range"
                min={1}
                max={6}
                value={acHours}
                onChange={(e) => setAcHours(Number(e.target.value))}
                className="w-full accent-blue-500"
                style={{ accentColor: '#3B82F6' }}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 hour</span>
                <span>6 hours</span>
              </div>
            </div>
          </div>

          <div
            className="rounded-lg p-4 space-y-2"
            style={{ background: '#0F172A', border: '1px solid #334155' }}
          >
            <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-3">
              Live Formula
            </div>
            <div className="text-sm text-gray-300 font-mono leading-relaxed">
              <div>
                {acHours} hrs × {acCount} ACs × 1.75 kW × ₹8 × 180 days
              </div>
              <div className="text-white font-bold text-base mt-2">
                = ₹{inr(liveCalc)} / year
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={runSim}
          className="px-6 py-2.5 rounded-lg text-sm font-medium text-white transition-colors hover:opacity-90"
          style={{ background: '#7C3AED' }}
        >
          ✨ Simulate
        </button>

        {simResult !== null && (
          <div
            className="rounded-xl p-5 space-y-3"
            style={{ background: '#0F172A', border: '1px solid #7C3AED' }}
          >
            <div className="text-lg font-bold text-white">Simulation Results</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className="rounded-lg p-4 text-center"
                style={{ background: '#1E293B' }}
              >
                <div className="text-green-400 text-2xl font-bold">
                  ₹{inr(simResult)}
                </div>
                <div className="text-gray-400 text-xs mt-1">Annual Savings</div>
              </div>
              <div
                className="rounded-lg p-4 text-center"
                style={{ background: '#1E293B' }}
              >
                <div className="text-blue-400 text-2xl font-bold">
                  {Math.round(simResult / 8 * 0.82)} kg
                </div>
                <div className="text-gray-400 text-xs mt-1">CO₂ Reduced/year</div>
              </div>
              <div
                className="rounded-lg p-4 text-center"
                style={{ background: '#1E293B' }}
              >
                <div className="text-emerald-400 text-2xl font-bold">
                  ₹{inr(simResult * 5)}
                </div>
                <div className="text-gray-400 text-xs mt-1">Over 5 Years</div>
              </div>
            </div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
              style={{ background: '#14532D', color: '#86EFAC' }}
            >
              ✅ Reduce AC hours in {simBuilding} by {acHours}h/day to save ₹{inr(simResult)} annually
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
