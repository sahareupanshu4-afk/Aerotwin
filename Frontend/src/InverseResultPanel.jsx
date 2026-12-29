import React, { useEffect, useMemo, useState } from "react";
import { fetchInverseRuns } from "./api";

function formatAlpha(val) {
  if (typeof val !== "number" || !Number.isFinite(val)) return "—";
  return Math.abs(val) < 1e-2 && val !== 0
    ? val.toExponential(3)
    : val.toFixed(5);
}

export default function InverseResultPanel({ retryCount }) {
  const [runs, setRuns] = useState([]);
  const [endpoint, setEndpoint] = useState(null);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRuns() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchInverseRuns(15000, controller.signal);
        const list = Array.isArray(result?.runs) ? result.runs : [];
        if (!controller.signal.aborted) {
          setRuns(list);
          setEndpoint(result?.endpoint ?? null);
          setSelectedId((prev) =>
            list.some((r) => r.id === prev) ? prev : (list[0]?.id ?? "")
          );
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setRuns([]);
          setEndpoint(null);
          setError(err?.message || "Failed to load inverse runs");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRuns();
    return () => {
      controller.abort();
    };
  }, [retryCount]);

  const activeRun = useMemo(
    () => runs.find((r) => r.id === selectedId) || runs[0] || null,
    [runs, selectedId]
  );

  return (
    <aside
      className="inverse-panel"
      aria-label="Inverse thermal diffusivity results"
    >
      <div className="inverse-panel-header">
        <span className="inverse-panel-title">
          Inverse Result (α){endpoint ? ` • ${endpoint}` : ""}
        </span>
        {runs.length > 1 && (
          <select
            className="inverse-run-select"
            value={activeRun?.id ?? ""}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select inverse run"
          >
            {runs.map((run) => (
              <option key={run.id} value={run.id}>
                {run.label || run.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading && !runs.length && (
        <p className="inverse-status">Loading saved inverse runs...</p>
      )}

      {!loading && (error || !activeRun) && (
        <p className="inverse-status inverse-status-error">
          {error || "No saved inverse runs returned"}
        </p>
      )}

      {activeRun && (
        <div className="inverse-grid">
          <div className="inverse-metric">
            <span className="inverse-label">Estimated α</span>
            <span className="inverse-value">
              {formatAlpha(activeRun.estimatedAlpha)}
            </span>
          </div>
          <div className="inverse-metric">
            <span className="inverse-label">True α</span>
            <span className="inverse-value">
              {formatAlpha(activeRun.trueAlpha)}
            </span>
          </div>
          <div className="inverse-metric">
            <span className="inverse-label">Abs Error</span>
            <span className="inverse-value">
              {formatAlpha(activeRun.absError)}
            </span>
          </div>
          <div className="inverse-metric">
            <span className="inverse-label">Rel Error</span>
            <span className="inverse-value">
              {typeof activeRun.relErrorPct === "number" &&
              Number.isFinite(activeRun.relErrorPct)
                ? `${activeRun.relErrorPct.toFixed(2)}%`
                : "—"}
            </span>
          </div>
          {(activeRun.noise !== null || activeRun.weight !== null) && (
            <div className="inverse-metric">
              <span className="inverse-label">Noise / Weight</span>
              <span className="inverse-value">
                {activeRun.noise ?? "—"} / {activeRun.weight ?? "—"}
              </span>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}