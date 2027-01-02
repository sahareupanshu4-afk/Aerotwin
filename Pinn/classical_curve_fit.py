
import numpy as np
import pandas as pd
from scipy.optimize import curve_fit
from pathlib import Path

# Load actual sensor dataset
df = pd.read_csv("data/sensor_data.csv")

x = df["x"].to_numpy(dtype=float)
t = df["t"].to_numpy(dtype=float)
T = df["T"].to_numpy(dtype=float)

# Remove invalid values
valid = np.isfinite(x) & np.isfinite(t) & np.isfinite(T)
x, t, T = x[valid], t[valid], T[valid]

# Analytical solution of 1D heat equation
L = 1.0

def analytical_solution(inputs, A, alpha):
    x, t = inputs
    return A * np.sin(np.pi * x / L) * np.exp(
        -alpha * (np.pi / L)**2 * t
    )

# Initial parameter guesses
initial_guess = [100.0, 0.1]

# Perform classical curve fitting
params, covariance = curve_fit(
    analytical_solution,
    (x, t),
    T,
    p0=initial_guess,
    bounds=([0, 1e-8], [np.inf, np.inf]),
    maxfev=50000
)

A_est, alpha_est = params

# Calculate predictions and errors
predicted = analytical_solution((x, t), A_est, alpha_est)

mae = np.mean(np.abs(T - predicted))
rmse = np.sqrt(np.mean((T - predicted) ** 2))

# Results
print("\nCLASSICAL CURVE FITTING RESULTS")
print("=" * 40)
print("Total readings:", len(T))
print("Estimated amplitude:", A_est)
print("Estimated alpha:", alpha_est)
print("MAE:", mae)
print("RMSE:", rmse)

# Save results
output_dir = Path("Docs/ganeswara")
output_dir.mkdir(parents=True, exist_ok=True)

with open(output_dir / "classical_curve_fit_results.txt", "w") as f:
    f.write("CLASSICAL CURVE FITTING RESULTS\n")
    f.write("=" * 40 + "\n")
    f.write(f"Total readings: {len(T)}\n")
    f.write(f"Estimated amplitude: {A_est:.8f}\n")
    f.write(f"Estimated alpha: {alpha_est:.8f}\n")
    f.write(f"MAE: {mae:.8f}\n")
    f.write(f"RMSE: {rmse:.8f}\n")

print("\nResults saved successfully!")
