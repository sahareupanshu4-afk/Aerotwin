import React, { useEffect, useState } from "react";
import { fetchInverseRuns } from "./api";

function formatAlpha(val) {
  if (!Number.isFinite(val)) return "—";
  return Math.abs(val) < 0.01 && val !== 0
    ? val.toExponential(3)
    : val.toFixed(4);
}

export default function InverseResultPanel({ retryCount = 0 }) {
  const [runs, setRuns] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      setErrorMsg("");
      try {
        const { runs: loaded } = await fetchInverseRuns();
        if (cancelled) return;
        setRuns(loaded);
        if (loaded.length > 0) {
          setSelectedId(loaded[loaded.length - 1].id);
          setStatus("ready");
        } else {
          setStatus("empty");
        }
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(err.message || "Could not load inverse results.");
        setStatus("error");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const activeRun =
    runs.find((r) => r.id === selectedId) ?? runs[runs.length - 1] ?? null;
  const maxScale = activeRun
    ? Math.max(
        Math.abs(activeRun.estimatedAlpha),
        Math.abs(activeRun.trueAlpha),
        1e-9
      ) * 1.15
    : 1;

  return (
    <section className="inverse-panel" aria-label="Inverse Alpha Result">
      <div className="inverse-panel-header">
        <span className="inverse-panel-title">Inverse Result (α)</span>
        {runs.length > 1 && (
          <select
            className="inverse-run-select"
            value={activeRun?.id ?? ""}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select saved run"
          >
            {runs.map((run) => (
              <option key={run.id} value={run.id}>
                {run.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {status === "loading" && (
        <p className="inverse-status">Loading saved runs…</p>
      )}
      {status === "empty" && (
        <p className="inverse-status">No saved inverse runs in API yet.</p>
      )}
      {status === "error" && (
        <p className="inverse-status inverse-error">{errorMsg}</p>
      )}

      {status === "ready" && activeRun && (
        <>
          <div className="inverse-metrics">
            <div className="inverse-metric">
              <span className="inverse-label">Estimated α</span>
              <strong className="inverse-value est">
                {formatAlpha(activeRun.estimatedAlpha)}
              </strong>
            </div>
            <div className="inverse-metric">
              <span className="inverse-label">True α</span>
              <strong className="inverse-value truth">
                {formatAlpha(activeRun.trueAlpha)}
              </strong>
            </div>
          </div>

          <div className="inverse-bars">
            <div className="inverse-bar-row">
              <span>Est</span>
              <div className="inverse-bar-track">
                <div
                  className="inverse-bar-fill est"
                  style={{
                    width: `${Math.min(
                      100,
                      (Math.abs(activeRun.estimatedAlpha) / maxScale) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
            <div className="inverse-bar-row">
              <span>True</span>
              <div className="inverse-bar-track">
                <div
                  className="inverse-bar-fill truth"
                  style={{
                    width: `${Math.min(
                      100,
                      (Math.abs(activeRun.trueAlpha) / maxScale) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="inverse-footer">
            <span>|Δα|: {formatAlpha(activeRun.absError)}</span>
            {activeRun.relErrorPct !== null && (
              <span>Err: {activeRun.relErrorPct.toFixed(2)}%</span>
            )}
          </div>
        </>
      )}
    </section>
  );
}