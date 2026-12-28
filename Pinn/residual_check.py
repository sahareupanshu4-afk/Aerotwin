
"""Calculate PDE residual using the trained AeroTwin PINN."""

from pathlib import Path

import numpy as np
import torch
import matplotlib.pyplot as plt

from Pinn.model import PINN
from Pinn.physics_loss import pde_residual

# Heat equation parameters
ALPHA = 0.1
LB = [0, 0, 0, 0]
UB = [1, 1, 1, 1]

NX = 51
NT = 51

# Device
device = torch.device("cpu")

# Load trained PINN
model = PINN(LB, UB, hidden=64, layers=4).to(device)

checkpoint_path = Path(__file__).resolve().parent / "pinn.pt"

state_dict = torch.load(
    checkpoint_path,
    map_location=device,
    weights_only=True
)

model.load_state_dict(state_dict)
model.eval()

print("Trained PINN checkpoint loaded successfully!")

# Create spatial and time grids
x = np.linspace(0, 1, NX)
t = np.linspace(0, 1, NT)

X, T = np.meshgrid(x, t)

# Fix y and z at the middle of the domain
Y = np.full_like(X, 0.5)
Z = np.full_like(X, 0.5)

# Convert grid into PyTorch tensors
x_tensor = torch.tensor(
    X.reshape(-1, 1), dtype=torch.float32, device=device
)
y_tensor = torch.tensor(
    Y.reshape(-1, 1), dtype=torch.float32, device=device
)
z_tensor = torch.tensor(
    Z.reshape(-1, 1), dtype=torch.float32, device=device
)
t_tensor = torch.tensor(
    T.reshape(-1, 1), dtype=torch.float32, device=device
)

# Calculate actual PDE residual using autograd
residual = pde_residual(
    model,
    x_tensor,
    y_tensor,
    z_tensor,
    t_tensor,
    ALPHA
)

residual_map = residual.detach().cpu().numpy().reshape(X.shape)

# Calculate residual statistics
interior = residual_map[1:-1, 1:-1]

mean_residual = np.mean(np.abs(interior))
max_residual = np.max(np.abs(interior))
rms_residual = np.sqrt(np.mean(interior ** 2))

print("\nTRAINED PINN PHYSICS VALIDATION")
print("=" * 40)
print(f"Alpha: {ALPHA}")
print(f"Grid: {NX} x {NT}")
print(f"Mean Absolute Residual: {mean_residual:.8f}")
print(f"Maximum Absolute Residual: {max_residual:.8f}")
print(f"RMS Residual: {rms_residual:.8f}")

# Generate residual map
plt.figure(figsize=(9, 6))

contour = plt.contourf(
    X, T, residual_map,
    levels=30,
    cmap="coolwarm"
)

plt.colorbar(contour, label="PDE Residual")
plt.xlabel("Position (x)")
plt.ylabel("Time (t)")
plt.title("Trained PINN - 3D Heat Equation Residual Map")
plt.tight_layout()

# Save output
root = Path(__file__).resolve().parent.parent
output_dir = root / "Docs" / "ganeswara"
output_dir.mkdir(parents=True, exist_ok=True)

output_file = output_dir / "residual_map.png"

plt.savefig(output_file, dpi=300, bbox_inches="tight")
plt.close()

# Save residual metrics
metrics_file = output_dir / "residual_metrics.txt"

with open(metrics_file, "w", encoding="utf-8") as f:
    f.write("Trained PINN Physics Residual\n")
    f.write("=============================\n")
    f.write(f"Alpha: {ALPHA}\n")
    f.write(f"Grid: {NX} x {NT}\n")
    f.write("Method: PyTorch automatic differentiation\n")
    f.write("Model: Pinn/pinn.pt\n")
    f.write(f"Mean Absolute Residual: {mean_residual:.8f}\n")
    f.write(f"Maximum Absolute Residual: {max_residual:.8f}\n")
    f.write(f"RMS Residual: {rms_residual:.8f}\n")

print("\nGenerated files:")
print(output_file)
print(metrics_file)
print("\nTrained PINN residual validation completed!")
