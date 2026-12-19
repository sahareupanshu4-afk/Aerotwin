
import numpy as np

# Parameters
alpha = 0.01
length = 1.0
total_time = 0.1

nx = 51
nt = 51

x = np.linspace(0, length, nx)
t = np.linspace(0, total_time, nt)

dx = x[1] - x[0]
dt = t[1] - t[0]

X, T = np.meshgrid(x, t)

# Dummy PINN prediction
u = (
    np.exp(-alpha * np.pi**2 * T)
    * np.sin(np.pi * X)
    + 0.01 * T * np.sin(2 * np.pi * X)
)

# First derivative with respect to time
u_t = np.gradient(u, dt, axis=0)

# Second derivative with respect to position
u_xx = np.gradient(
    np.gradient(u, dx, axis=1),
    dx,
    axis=1
)

# Calculate PDE residual
residual = u_t - alpha * u_xx

# Ignore boundary points for the summary
interior = residual[1:-1, 1:-1]

print("PHYSICS RESIDUAL CHECK")
print("----------------------")
print("Mean absolute residual:", np.mean(np.abs(interior)))
print("Maximum absolute residual:", np.max(np.abs(interior)))
print("RMS residual:", np.sqrt(np.mean(interior**2)))

if np.max(np.abs(interior)) < 0.01:
    print("Residual check: PASS")
else:
    print("Residual check: NEEDS IMPROVEMENT")
