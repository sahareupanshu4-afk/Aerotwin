from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt

# Heat equation parameters
alpha = 0.01
length = 1.0

# Create x and time grids
x = np.linspace(0, length, 50)
t = np.linspace(0, 0.1, 50)

X, T = np.meshgrid(x, t)

# Analytical baseline solution
baseline = np.exp(-alpha * np.pi**2 * T) * np.sin(np.pi * X)

# Dummy PINN prediction (temporary)
pinn_prediction = baseline + 0.01 * np.sin(2 * np.pi * X) * T

# Calculate absolute error
error = np.abs(baseline - pinn_prediction)

# Plot results
fig, axes = plt.subplots(1, 3, figsize=(16, 5))

plots = [
    (baseline, "Baseline Solution"),
    (pinn_prediction, "PINN Prediction (Dummy)"),
    (error, "Absolute Error Map")
]

for ax, (data, title) in zip(axes, plots):
    contour = ax.contourf(X, T, data, levels=30, cmap="viridis")
    ax.set_title(title)
    ax.set_xlabel("Position (x)")
    ax.set_ylabel("Time (t)")
    fig.colorbar(contour, ax=ax)

plt.tight_layout()
output_dir = Path(__file__).resolve().parent.parent / "Docs" / "ganeswara docs"
output_dir.mkdir(parents=True, exist_ok=True)

plt.savefig(output_dir / "error_map.png", dpi=300)
plt.show()

print("Error map generated successfully!")
print("Mean absolute error:", np.mean(error))
print("Maximum absolute error:", np.max(error))
