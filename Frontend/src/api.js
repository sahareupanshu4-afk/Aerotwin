const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://aerotwin-km9h.onrender.com";

export async function fetchTemperatures(points) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ points }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.temperatures;
}