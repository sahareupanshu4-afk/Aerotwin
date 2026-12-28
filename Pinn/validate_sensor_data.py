
import numpy as np
import pandas as pd
from pathlib import Path

# Load sensor data
csv_path = Path(__file__).parent / "sensor_data.csv"
df = pd.read_csv(csv_path)

# Check required columns
required = ["x", "t", "temperature"]
if not all(col in df.columns for col in required):
    raise ValueError(f"CSV must contain: {required}")

x = df["x"].to_numpy()
t = df["t"].to_numpy()
T = df["temperature"].to_numpy()

# Fit amplitude and alpha using analytical solution
best_error = float("inf")
best_alpha = None
best_amplitude = None

for alpha in np.linspace(0.0, 2.0, 20001):
    shape = np.sin(np.pi * x) * np.exp(-alpha * np.pi**2 * t)

    amplitude = np.dot(shape, T) / np.dot(shape, shape)
    predicted = amplitude * shape

    error = np.mean((T - predicted) ** 2)

    if error < best_error:
        best_error = error
        best_alpha = alpha
        best_amplitude = amplitude

# Calculate analytical temperatures
analytical = (
    best_amplitude
    * np.sin(np.pi * x)
    * np.exp(-best_alpha * np.pi**2 * t)
)

# Validation metrics
mae = np.mean(np.abs(T - analytical))
rmse = np.sqrt(np.mean((T - analytical) ** 2))
noise_std = np.std(T - analytical, ddof=1)

print("SENSOR DATA VALIDATION")
print("----------------------")
print("Total readings:", len(df))
print("Estimated alpha:", best_alpha)
print("Estimated amplitude:", best_amplitude)
print("MAE:", mae)
print("RMSE:", rmse)
print("Residual standard deviation:", noise_std)

# Save results
output = Path(__file__).resolve().parent.parent / "docs" / "ganeswara"
output.mkdir(parents=True, exist_ok=True)

with open(output / "sensor_validation_results.txt", "w") as f:
    f.write(f"Readings: {len(df)}\n")
    f.write(f"Estimated alpha: {best_alpha:.6f}\n")
    f.write(f"Estimated amplitude: {best_amplitude:.6f}\n")
    f.write(f"MAE: {mae:.6f}\n")
    f.write(f"RMSE: {rmse:.6f}\n")
    f.write(f"Residual standard deviation: {noise_std:.6f}\n")

print("\nValidation results saved successfully!")
