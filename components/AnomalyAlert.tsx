'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AnomalyAlert() {
  const [dismissed, setDismissed] = useState(false);
  const [ticketRaised, setTicketRaised] = useState(false);

  if (dismissed) return null;

  return (
    <div style={{ background: '#7F1D1D', borderBottom: '1px solid #EF4444' }}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-red-100 font-medium">
          🚨 ACTIVE ANOMALY — LC2 Block: ₹4,200 wasted this week · Friday 6–9pm · 0 classes scheduled · ACs running at full load
        </p>
        <div className="flex items-center gap-3 flex-shrink-0">
          <Link href="/map" className="text-red-200 hover:text-white text-sm underline">
            View Details →
          </Link>
          {ticketRaised ? (
            <span className="text-green-300 text-sm font-medium">✅ TKT-002 raised. Facilities team notified.</span>
          ) : (
            <button
              onClick={() => setTicketRaised(true)}
              className="text-white text-xs px-3 py-1 rounded font-medium transition-colors"
              style={{ background: '#DC2626' }}
            >
              Raise Ticket
            </button>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="text-red-300 hover:text-white text-lg leading-none"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
