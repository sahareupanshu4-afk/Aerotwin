import React, { useEffect, useMemo, useState } from "react";
import Plot from "react-plotly.js";
import { fetchTimeseries } from "./api";

const PROBE_POINT = { x: 0.5, y: 0.5, z: 0.5 };

export default function TempOverTimeChart({ time, retryCount, onSelectTime }) {
  const [series, setSeries] = useState({ times: [], temperatures: [], source: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadProbeSeries() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchTimeseries(
          PROBE_POINT.x,
          PROBE_POINT.y,
          PROBE_POINT.z
        );
        if (!isCancelled) {
          setSeries(result);
        }
      } catch (err) {
        if (!isCancelled) {
          setSeries({ times: [], temperatures: [], source: null });
          setError(err.message || "Failed to load probe series");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadProbeSeries();
    return () => {
      isCancelled = true;
    };
  }, [retryCount]);

  const activeTemp = useMemo(() => {
    if (!series.times.length) return null;
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < series.times.length; i++) {
      const diff = Math.abs(series.times[i] - time);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return series.temperatures[bestIdx];
  }, [series, time]);

  if (loading && !series.times.length) {
    return (
      <div className="chart-pill chart-status">
        Loading probe series...
      </div>
    );
  }

  if (error || !series.times.length) {
    return (
      <div className="chart-pill chart-status chart-status-error">
        {error || "No probe data returned"}
      </div>
    );
  }

  return (
    <div className="chart-pill">
      <Plot
        data={[
          {
            x: series.times,
            y: series.temperatures,
            type: "scatter",
            mode: "lines+markers",
            line: { color: "#0284c7", width: 2 },
            marker: { size: 4, color: "#38bdf8" },
            hovertemplate: "t = %{x:.2f} s<br>T = %{y:.1f} K<extra></extra>",
          },
          ...(activeTemp !== null
            ? [
                {
                  x: [time],
                  y: [activeTemp],
                  type: "scatter",
                  mode: "markers",
                  marker: {
                    size: 8,
                    color: "#eab308",
                    line: { color: "#0f172a", width: 1.5 },
                  },
                  hoverinfo: "skip",
                },
              ]
            : []),
        ]}
        layout={{
          width: 260,
          height: 112,
          margin: { l: 38, r: 10, t: 24, b: 24 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          showlegend: false,
          title: {
            text:
              series.source === "timeseries"
                ? "Probe (0.5, 0.5, 0.5) • /timeseries"
                : "Probe (0.5, 0.5, 0.5) • /predict",
            font: { size: 10, color: "#e2e8f0" },
            y: 0.94,
          },
          xaxis: {
            range:[0, 1],
            tickvals: [0, 0.5, 1],
            ticktext: ["0.0 s", "0.5 s", "1.0 s"],
            tickfont: { size: 9, color: "#94a3b8" },
            gridcolor: "rgba(148, 163, 184, 0.14)",
            zeroline: false,
          },
          yaxis: {
            tickfont: { size: 9, color: "#94a3b8" },
            gridcolor: "rgba(148, 163, 184, 0.14)",
            zeroline: false,
          },
          shapes: [
            {
              type: "line",
              x0: time,
              x1: time,
              y0: 0,
              y1: 1,
              yref: "paper",
              line: { color: "#eab308", width: 1.5, dash: "dot" },
            },
          ],
        }}
        config={{ displayModeBar: false, responsive: false }}
        onClick={(ev) => {
          const clickedT = ev?.points?.[0]?.x;
          if (typeof clickedT === "number" && onSelectTime) {
            const snapped = Math.round(clickedT * 20) / 20;
            onSelectTime(Math.min(1, Math.max(0, Number(snapped.toFixed(2)))));
          }
        }}
      />
    </div>
  );
}