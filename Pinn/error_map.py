
from pathlib import Path

import numpy as np
import torch
import matplotlib.pyplot as plt

from Pinn.model import PINN

# Same parameters used in train.py
ALPHA = 0.1
LB = [0, 0, 0, 0]
UB = [1, 1, 1, 1]

# Project root and output folder
ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "docs" / "ganeswara"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Load the trained model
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

# Generate x-time grid
x = np.linspace(0, 1, 100)
t = np.linspace(0, 1, 100)

X, T = np.meshgrid(x, t)

# Fix y and z at the middle of their domain
Y = np.full_like(X, 0.5)
Z = np.full_like(X, 0.5)

# Analytical baseline
baseline = np.sin(np.pi * X) * np.exp(
    -ALPHA * np.pi**2 * T
)

# PINN prediction
x_tensor = torch.tensor(X.reshape(-1, 1), dtype=torch.float32)
y_tensor = torch.tensor(Y.reshape(-1, 1), dtype=torch.float32)
z_tensor = torch.tensor(Z.reshape(-1, 1), dtype=torch.float32)
t_tensor = torch.tensor(T.reshape(-1, 1), dtype=torch.float32)

with torch.no_grad():
    prediction = model(
        x_tensor, y_tensor, z_tensor, t_tensor
    )

pinn_prediction = prediction.cpu().numpy().reshape(X.shape)

# Calculate errors
error = np.abs(baseline - pinn_prediction)

mae = np.mean(error)
rmse = np.sqrt(np.mean(error**2))
max_error = np.max(error)

print("\nPINN vs Analytical Baseline")
print(f"MAE       : {mae:.8f}")
print(f"RMSE      : {rmse:.8f}")
print(f"Max Error : {max_error:.8f}")

# Plot three heatmaps
fig, axes = plt.subplots(1, 3, figsize=(18, 5))

plots = [
    (baseline, "Analytical Baseline"),
    (pinn_prediction, "Trained PINN Prediction"),
    (error, "Absolute Error Map")
]

for ax, (data, title) in zip(axes, plots):
    contour = ax.contourf(
        X, T, data, levels=40, cmap="viridis"
    )
    ax.set_title(title)
    ax.set_xlabel("Position (x)")
    ax.set_ylabel("Time (t)")
    fig.colorbar(contour, ax=ax)

plt.tight_layout()

plot_path = OUTPUT_DIR / "error_map.png"
plt.savefig(plot_path, dpi=300)
plt.close()

# Save numerical metrics
metrics_path = OUTPUT_DIR / "error_metrics.txt"

with open(metrics_path, "w", encoding="utf-8") as f:
    f.write("PINN vs Analytical Baseline\n")
    f.write("===========================\n")
    f.write(f"Alpha: {ALPHA}\n")
    f.write("Grid: 100 x 100\n")
    f.write("y = 0.5, z = 0.5\n")
    f.write(f"MAE: {mae:.8f}\n")
    f.write(f"RMSE: {rmse:.8f}\n")
    f.write(f"Maximum Error: {max_error:.8f}\n")

print("\nGenerated files:")
print(plot_path)
print(metrics_path)
