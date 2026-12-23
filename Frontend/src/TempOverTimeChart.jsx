import React, { useEffect, useState } from 'react';
import { fetchTemperatures } from './api';

const PROBE_POINT = new Array(0.5, 0.5, 0.5);
const TIME_STEPS = Array.from({ length: 21 }, (_, i) => Number((i * 0.05).toFixed(2)));

function buildFallbackSeries(steps) {
  return steps.map((tNorm) => {
    const spatial = 0.65 * PROBE_POINT.at(2) + 0.35 * PROBE_POINT.at(1);
    const wave = 0.25 * Math.sin(tNorm * Math.PI + PROBE_POINT.at(0) * 1.4);
    const clamped = Math.min(1, Math.max(0, spatial * (0.45 + 0.55 * tNorm) + wave));
    return 300 + 900 * clamped;
  });
}

export default function TempOverTimeChart({ time, retryCount }) {
  const [temps, setTemps] = useState(() => buildFallbackSeries(TIME_STEPS));

  useEffect(() => {
    let isCancelled = false;

    async function loadProbeSeries() {
      const points = TIME_STEPS.map((t) => PROBE_POINT.concat(t));
      try {
        const result = await fetchTemperatures(points);
        if (!isCancelled && Array.isArray(result) && result.length === TIME_STEPS.length) {
          setTemps(result);
        }
      } catch {
        if (!isCancelled) {
          setTemps(buildFallbackSeries(TIME_STEPS));
        }
      }
    }

    loadProbeSeries();
    return () => {
      isCancelled = true;
    };
  }, [retryCount]);

  const width = 240;
  const height = 104;
  const padL = 36;
  const padR = 10;
  const padT = 20;
  const padB = 22;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minY = Math.min(...temps);
  const maxY = Math.max(...temps);
  const spanY = maxY - minY > 1e-6 ? maxY - minY : 1;

  const toX = (t) => padL + t * plotW;
  const toY = (v) => padT + plotH - ((v - minY) / spanY) * plotH;

  const linePoints = TIME_STEPS.map((t, i) => `${toX(t).toFixed(1)},${toY(temps.at(i)).toFixed(1)}`).join(' ');
  const markerX = toX(Math.min(1, Math.max(0, time)));

  return (
    <div className="chart-pill">
      <svg width={width} height={height} role="img" aria-label="Probe Temp vs Time">
        <text x={width / 2} y={12} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0f172a">
          Probe Temp vs Time
        </text>
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="rgba(15,23,42,0.2)" />
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="rgba(15,23,42,0.2)" />
        <text x={padL - 4} y={padT + 4} textAnchor="end" fontSize="8.5" fill="#475569">
          {maxY.toFixed(1)}
        </text>
        <text x={padL - 4} y={padT + plotH} textAnchor="end" fontSize="8.5" fill="#475569">
          {minY.toFixed(1)}
        </text>
        <text x={padL} y={height - 6} textAnchor="start" fontSize="8.5" fill="#475569">
          0.0s
        </text>
        <text x={padL + plotW} y={height - 6} textAnchor="end" fontSize="8.5" fill="#475569">
          1.0s
        </text>
        <polyline fill="none" stroke="#0284c7" strokeWidth="2" points={linePoints} />
        <line
          x1={markerX}
          y1={padT}
          x2={markerX}
          y2={padT + plotH}
          stroke="#eab308"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
      </svg>
    </div>
  );
}