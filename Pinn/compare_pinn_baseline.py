
"""Compare the trained PINN with the analytical heat equation solution."""

from pathlib import Path

import numpy as np
import torch
import matplotlib.pyplot as plt

from Pinn.model import PINN

# Parameters
ALPHA = 0.1
LB = [0, 0, 0, 0]
UB = [1, 1, 1, 1]

# Load trained model
device = torch.device("cpu")

model = PINN(LB, UB, hidden=64, layers=4)

checkpoint_path = Path(__file__).resolve().parent / "pinn.pt"

state_dict = torch.load(
    checkpoint_path,
    map_location=device,
    weights_only=True
)

model.load_state_dict(state_dict)
model.eval()

print("Trained PINN checkpoint loaded successfully!")

# Generate grid
x = np.linspace(0, 1, 100)
t = np.linspace(0, 1, 100)

X, T = np.meshgrid(x, t)

Y = np.full_like(X, 0.5)
Z = np.full_like(X, 0.5)

# Analytical solution
baseline = np.sin(np.pi * X) * np.exp(
    -ALPHA * np.pi**2 * T
)

# Convert inputs to tensors
x_tensor = torch.tensor(X.reshape(-1, 1), dtype=torch.float32)
y_tensor = torch.tensor(Y.reshape(-1, 1), dtype=torch.float32)
z_tensor = torch.tensor(Z.reshape(-1, 1), dtype=torch.float32)
t_tensor = torch.tensor(T.reshape(-1, 1), dtype=torch.float32)

# PINN prediction
with torch.no_grad():
    prediction = model(
        x_tensor,
        y_tensor,
        z_tensor,
        t_tensor
    )

pinn_prediction = prediction.cpu().numpy().reshape(X.shape)

# Calculate error
error = np.abs(baseline - pinn_prediction)

mae = np.mean(error)
rmse = np.sqrt(np.mean(error**2))
max_error = np.max(error)

print("\nTRAINED PINN VS ANALYTICAL BASELINE")
print("=" * 45)
print(f"MAE       : {mae:.8f}")
print(f"RMSE      : {rmse:.8f}")
print(f"Max Error : {max_error:.8f}")

# Plot comparison
fig, axes = plt.subplots(1, 3, figsize=(18, 5))

plots = [
    (baseline, "Analytical Baseline"),
    (pinn_prediction, "Trained PINN Prediction"),
    (error, "Absolute Error")
]

for ax, (data, title) in zip(axes, plots):
    contour = ax.contourf(
        X, T, data,
        levels=40,
        cmap="viridis"
    )

    ax.set_title(title)
    ax.set_xlabel("Position (x)")
    ax.set_ylabel("Time (t)")
    fig.colorbar(contour, ax=ax)

plt.suptitle("Trained PINN vs Analytical Baseline")
plt.tight_layout()

# Save outputs
root = Path(__file__).resolve().parent.parent
output_dir = root / "Docs" / "ganeswara"
output_dir.mkdir(parents=True, exist_ok=True)

plot_path = output_dir / "comparison_plot.png"

plt.savefig(plot_path, dpi=300, bbox_inches="tight")
plt.close()

# Save metrics
metrics_path = output_dir / "comparison_metrics.txt"

with open(metrics_path, "w", encoding="utf-8") as f:
    f.write("Trained PINN vs Analytical Baseline\n")
    f.write("===================================\n")
    f.write(f"Alpha: {ALPHA}\n")
    f.write("Grid: 100 x 100\n")
    f.write("y = 0.5, z = 0.5\n")
    f.write(f"MAE: {mae:.8f}\n")
    f.write(f"RMSE: {rmse:.8f}\n")
    f.write(f"Maximum Error: {max_error:.8f}\n")

print("\nGenerated files:")
print(plot_path)
print(metrics_path)
print("\nComparison completed successfully!")
