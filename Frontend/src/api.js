const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://aerotwin-km9h.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

const PROBE_TIME_STEPS = Array.from({ length: 21 }, (_, i) =>
  Number((i * 0.05).toFixed(2))
);

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function extractRawRuns(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.inverse_results)) return payload.inverse_results;
  if (Array.isArray(payload?.runs)) return payload.runs;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.items)) return payload.items;
  if (payload && typeof payload === "object") return [payload];
  return [];
}

function normalizeRun(run, index) {
  if (!run || typeof run !== "object") return null;

  const estimatedAlpha = toFiniteNumber(
    run.estimated_alpha ??
      run.alpha_est ??
      run.alpha_hat ??
      run.predicted_alpha ??
      run.estimatedAlpha ??
      run.estimated ??
      run.result?.estimated_alpha ??
      run.inverse?.estimated_alpha
  );

  const trueAlpha = toFiniteNumber(
    run.true_alpha ??
      run.alpha_true ??
      run.ground_truth_alpha ??
      run.target_alpha ??
      run.trueAlpha ??
      run.true ??
      run.result?.true_alpha ??
      run.inverse?.true_alpha
  );

  if (estimatedAlpha === null && trueAlpha === null) {
    return null;
  }

  const absError =
    estimatedAlpha !== null && trueAlpha !== null
      ? Math.abs(estimatedAlpha - trueAlpha)
      : toFiniteNumber(run.abs_error ?? run.error);

  const relErrorPct =
    absError !== null && trueAlpha !== null && Math.abs(trueAlpha) > 1e-12
      ? (absError / Math.abs(trueAlpha)) * 100
      : toFiniteNumber(run.relative_error_pct ?? run.rel_error_pct);

  const rawId = run.run_id ?? run.id ?? `run-${index + 1}`;

  return {
    id: String(rawId),
    label: run.run_name ?? run.name ?? run.label ?? `Run #${rawId}`,
    timestamp: run.created_at ?? run.timestamp ?? null,
    noise: run.noise_level ?? run.noise ?? null,
    weight: run.data_weight ?? run.sensor_weight ?? null,
    loss: toFiniteNumber(run.loss),
    estimatedAlpha,
    trueAlpha,
    absError,
    relErrorPct,
  };
}

export async function fetchTemperatures(points) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ points }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error (${response.status}): ${errorText || "Request failed"}`);
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.temperatures)) {
      throw new Error("Invalid response format from /predict");
    }

    return data.temperatures;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Request timed out (backend waking up). Click Retry.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchTimeseries(x = 0.5, y = 0.5, z = 0.5, timeoutMs = 6000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const query = new URLSearchParams({
      x: String(x),
      y: String(y),
      z: String(z),
    });

    const response = await fetch(`${API_BASE_URL}/timeseries?${query.toString()}`, {
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();

      if (Array.isArray(data?.times) && Array.isArray(data?.temperatures)) {
        return { times: data.times, temperatures: data.temperatures, source: "timeseries" };
      }
      if (Array.isArray(data?.t) && Array.isArray(data?.T)) {
        return { times: data.t, temperatures: data.T, source: "timeseries" };
      }
      if (Array.isArray(data)) {
        const clean = data
          .map((row) => ({
            t: toFiniteNumber(row?.t ?? row?.time),
            T: toFiniteNumber(row?.T ?? row?.temperature),
          }))
          .filter((row) => row.t !== null && row.T !== null);

        if (clean.length) {
          return {
            times: clean.map((row) => row.t),
            temperatures: clean.map((row) => row.T),
            source: "timeseries",
          };
        }
      }
    }
  } catch (err) {
    console.warn("/timeseries unavailable, querying real /predict probe points:", err.message);
  } finally {
    clearTimeout(timeoutId);
  }

  const probePoints = PROBE_TIME_STEPS.map((t) => [x, y, z, t]);
  const temperatures = await fetchTemperatures(probePoints);

  if (temperatures.length !== PROBE_TIME_STEPS.length) {
    throw new Error("Unexpected response length from /predict for probe series");
  }

  return {
    times: PROBE_TIME_STEPS,
    temperatures,
    source: "predict",
  };
}

export async function fetchInverseRuns(timeoutMs = 15000, externalSignal) {
  const endpoints = ["/inverse-results", "/runs", "/inverse-runs", "/inverse"];
  let lastError = null;
  let firstEmptyEndpoint = null;

  for (const path of endpoints) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();

    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeoutId);
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        throw abortErr;
      }
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        signal: controller.signal,
      });

      if (response.status === 404) {
        lastError = new Error(`Endpoint ${path} not found (404)`);
        continue;
      }
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API error (${response.status}): ${text || "Failed to load runs"}`);
      }

      const payload = await response.json();
      const runs = extractRawRuns(payload).map(normalizeRun).filter(Boolean);

      if (runs.length > 0) {
        return { runs, endpoint: path };
      }

      if (!firstEmptyEndpoint) {
        firstEmptyEndpoint = path;
      }
    } catch (err) {
      if (err.name === "AbortError" && externalSignal?.aborted) {
        throw err;
      }
      lastError =
        err.name === "AbortError"
          ? new Error("Timed out loading saved inverse runs. Click Retry.")
          : err;
    } finally {
      clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    }
  }

  if (firstEmptyEndpoint) {
    return { runs: [], endpoint: firstEmptyEndpoint };
  }

  throw lastError || new Error("No saved inverse-run endpoint responded on the API.");
}

export async function fetchInverseResults(externalSignal, timeoutMs = 60000) {
  const { runs } = await fetchInverseRuns(timeoutMs, externalSignal);
  return runs;
}