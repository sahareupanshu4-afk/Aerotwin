
import numpy as np
import matplotlib.pyplot as plt
from pathlib import Path

# ==========================================
# 1. HEAT EQUATION PARAMETERS
# ==========================================

alpha = 0.01
length = 1.0
total_time = 0.1

nx = 51
nt = 51

# Create spatial and time grids
x = np.linspace(0, length, nx)
t = np.linspace(0, total_time, nt)

dx = x[1] - x[0]
dt = t[1] - t[0]

X, T = np.meshgrid(x, t)

# ==========================================
# 2. DUMMY PINN PREDICTION
# ==========================================

# Analytical baseline solution with a small
# additional term representing prediction error.

u = (
    np.exp(-alpha * np.pi**2 * T)
    * np.sin(np.pi * X)
    + 0.01 * T * np.sin(2 * np.pi * X)
)

print("\nPINN PHYSICS VALIDATION")
print("=" * 40)

# ==========================================
# 3. CALCULATE DERIVATIVES
# ==========================================

# First derivative with respect to time
u_t = np.gradient(
    u,
    dt,
    axis=0,
    edge_order=2
)

# First derivative with respect to position
u_x = np.gradient(
    u,
    dx,
    axis=1,
    edge_order=2
)

# Second derivative with respect to position
u_xx = np.gradient(
    u_x,
    dx,
    axis=1,
    edge_order=2
)

# ==========================================
# 4. CALCULATE PDE RESIDUAL
# ==========================================

# Heat equation:
# du/dt = alpha * d2u/dx2

# Residual:
# R = du/dt - alpha * d2u/dx2

residual = u_t - alpha * u_xx

# Ignore boundary points for statistics
interior = residual[1:-1, 1:-1]

# ==========================================
# 5. RESIDUAL STATISTICS
# ==========================================

mean_residual = np.mean(np.abs(interior))

max_residual = np.max(np.abs(interior))

rms_residual = np.sqrt(np.mean(interior**2))

print("\nRESIDUAL STATISTICS")
print("-" * 40)

print(f"Mean Absolute Residual : {mean_residual:.8f}")
print(f"Maximum Absolute Residual : {max_residual:.8f}")
print(f"RMS Residual : {rms_residual:.8f}")

# ==========================================
# 6. PHYSICS VALIDATION
# ==========================================

threshold = 0.01

print("\nPHYSICS VALIDATION RESULT")
print("-" * 40)

if max_residual < threshold:
    print("Status: PASS")
    print("Residual is within the defined threshold.")
else:
    print("Status: NEEDS IMPROVEMENT")
    print("Residual exceeds the defined threshold.")

print(f"Validation threshold: {threshold}")

# ==========================================
# 7. PLOT RESIDUAL MAP
# ==========================================

plt.figure(figsize=(9, 6))

contour = plt.contourf(
    X,
    T,
    residual,
    levels=30,
    cmap="coolwarm"
)

plt.colorbar(
    contour,
    label="PDE Residual"
)

plt.xlabel("Position (x)")
plt.ylabel("Time (t)")

plt.title("1D Heat Equation - Physics Residual Map")

plt.tight_layout()

# ==========================================
# 8. SAVE RESIDUAL MAP
# ==========================================

output_dir = (
    Path(__file__).resolve().parent.parent
    / "Docs"
    / "ganeswara docs"
)

output_dir.mkdir(
    parents=True,
    exist_ok=True
)

output_file = output_dir / "residual_map.png"

plt.savefig(
    output_file,
    dpi=300,
    bbox_inches="tight"
)

print("\nOUTPUT")
print("-" * 40)
print("Residual map saved successfully!")
print(f"Location: {output_file}")

plt.show()

print("\nPhysics residual check completed!")
