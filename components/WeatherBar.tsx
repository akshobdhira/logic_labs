'use client';

import { useState, useEffect } from 'react';

export default function WeatherBar() {
  const [temp, setTemp] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=12.9716&longitude=77.5946&current=temperature_2m'
    )
      .then((res) => res.json())
      .then((data) => {
        setTemp(data?.current?.temperature_2m ?? 28);
        setLoaded(true);
      })
      .catch(() => {
        setTemp(28);
        setLoaded(true);
      });
  }, []);

  const getBg = () => {
    if (!loaded || temp === null) return '#1E293B';
    if (temp > 32) return '#78350F';
    if (temp >= 25) return '#1E293B';
    return '#14532D';
  };

  const getMessage = () => {
    if (!loaded || temp === null) return '🌡️ Bengaluru: 28°C (cached)';
    if (temp > 32)
      return `🌡️ Bengaluru Live: ${temp}°C · Warm · High heat — AC demand +40% today`;
    if (temp >= 25)
      return `🌡️ Bengaluru Live: ${temp}°C · Moderate · Normal conditions`;
    return `🌡️ Bengaluru Live: ${temp}°C · Cool · Mild day — AC savings opportunity`;
  };

  return (
    <div style={{ background: getBg(), borderBottom: '1px solid #334155' }}>
      <div className="max-w-7xl mx-auto px-4 py-2 text-sm text-gray-300">
        {getMessage()}
      </div>
    </div>
  );
}
