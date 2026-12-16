
import numpy as np
import matplotlib.pyplot as plt
import os

from finite_difference import finite_difference

# Analytical solution
def analytical_solution(x, t, alpha=0.01):
    return np.exp(-alpha * np.pi**2 * t) * np.sin(np.pi * x)


# Get finite difference results
x, numerical = finite_difference()

# Calculate analytical results at final time
analytical = analytical_solution(x, 0.1)

# Create comparison plot
plt.figure(figsize=(8, 5))

plt.plot(x, analytical, label="Analytical Solution",
         color="blue", linewidth=2)

plt.plot(x, numerical, label="Finite Difference",
         color="red", linestyle="--", linewidth=2)

plt.xlabel("Position (x)")
plt.ylabel("Temperature")
plt.title("Analytical vs Finite Difference Solution")

plt.legend()
plt.grid(True)

# Save graph
os.makedirs("Docs/ganeswara docs", exist_ok=True)
plt.savefig("Docs/ganeswara docs/comparison_plot.png",
            dpi=300)

plt.show()

print("Comparison plot saved successfully!")
