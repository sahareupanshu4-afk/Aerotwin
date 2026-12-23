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