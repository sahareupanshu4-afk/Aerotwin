import React from "react";

export default function BenchmarkChart({ results = [] }) {
  if (!results.length) {
    return (
      <div className="panel-card">
        <h3>Solver vs. PINN Benchmark</h3>
        <p className="muted-text">
          Add benchmark timings (same grid point count) from the final run to
          compare finite-difference and PINN inference times.
        </p>
      </div>
    );
  }

  const maxMs = Math.max(
    ...results.flatMap((r) => [r.fdTimeMs, r.pinnTimeMs]),
    1
  );

  return (
    <div className="panel-card">
      <div className="panel-header">
        <h3>Solver vs. PINN Benchmark</h3>
        <span className="panel-unit">Time (ms, lower is faster)</span>
      </div>

      <div className="benchmark-list">
        {results.map((row) => {
          const fdWidth = `${Math.max((row.fdTimeMs / maxMs) * 100, 2)}%`;
          const pinnWidth = `${Math.max((row.pinnTimeMs / maxMs) * 100, 2)}%`;
          const faster =
            row.pinnTimeMs <= row.fdTimeMs
              ? `PINN ${(row.fdTimeMs / row.pinnTimeMs).toFixed(2)}x faster`
              : `FD ${(row.pinnTimeMs / row.fdTimeMs).toFixed(2)}x faster`;

          return (
            <div key={row.gridLabel} className="benchmark-row">
              <div className="benchmark-meta">
                <span>{row.gridLabel}</span>
                <span>{faster}</span>
              </div>

              <div className="bar-track">
                <div className="bar-fill bar-fd" style={{ width: fdWidth }} />
              </div>
              <div className="bar-label">
                Finite-difference: {row.fdTimeMs.toFixed(2)} ms
              </div>

              <div className="bar-track">
                <div
                  className="bar-fill bar-pinn"
                  style={{ width: pinnWidth }}
                />
              </div>
              <div className="bar-label">
                PINN inference: {row.pinnTimeMs.toFixed(2)} ms
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}