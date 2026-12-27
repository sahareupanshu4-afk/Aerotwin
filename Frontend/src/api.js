const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://aerotwin-km9h.onrender.com"
).replace(/\/+$/, "");

const PROBE_TIME_STEPS = Array.from({ length: 21 }, (_, i) =>
  Number((i * 0.05).toFixed(2))
);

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
        return {
          times: data.map((row) => row.t ?? row.time),
          temperatures: data.map((row) => row.T ?? row.temperature),
          source: "timeseries",
        };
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