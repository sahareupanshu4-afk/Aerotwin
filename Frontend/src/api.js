const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://aerotwin-km9h.onrender.com"
).replace(/\/+$/, "");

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

export function buildDummyTimeseries(x = 0.5, y = 0.5, z = 0.5, steps = 21) {
  const times = [];
  const temperatures = [];
  const spatial = 0.65 * z + 0.35 * y;

  for (let i = 0; i < steps; i++) {
    const t = Number((i / (steps - 1)).toFixed(2));
    const wave = 0.25 * Math.sin(t * Math.PI + x * 1.4);
    const clamped = Math.min(1, Math.max(0, spatial * (0.45 + 0.55 * t) + wave));
    times.push(t);
    temperatures.push(Number((300 + 900 * clamped).toFixed(2)));
  }

  return { times, temperatures, source: "dummy" };
}

export async function fetchTimeseries(x = 0.5, y = 0.5, z = 0.5, timeoutMs = 8000) {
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

    if (!response.ok) {
      throw new Error(`/timeseries returned HTTP ${response.status}`);
    }

    const data = await response.json();

    if (Array.isArray(data?.times) && Array.isArray(data?.temperatures)) {
      return { times: data.times, temperatures: data.temperatures, source: "live" };
    }
    if (Array.isArray(data?.t) && Array.isArray(data?.T)) {
      return { times: data.t, temperatures: data.T, source: "live" };
    }
    if (Array.isArray(data)) {
      return {
        times: data.map((row) => row.t ?? row.time),
        temperatures: data.map((row) => row.T ?? row.temperature),
        source: "live",
      };
    }

    throw new Error("Invalid response format from /timeseries");
  } catch (err) {
    console.warn("Using dummy timeseries fallback:", err.message);
    return buildDummyTimeseries(x, y, z);
  } finally {
    clearTimeout(timeoutId);
  }
}