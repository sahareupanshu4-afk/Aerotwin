
import numpy as np
import pandas as pd
from scipy.optimize import curve_fit

# Load sensor data
df = pd.read_csv("Pinn/sensor_data.csv")

# Extract sensor values
x = df["x"].to_numpy()
t = df["t"].to_numpy()
T = df["temperature"].to_numpy()

# Analytical heat equation
def heat_model(inputs, amplitude, alpha):
    x, t = inputs
    return amplitude * np.sin(np.pi * x) * np.exp(
        -alpha * np.pi**2 * t
    )

# Estimate amplitude and alpha
params, _ = curve_fit(
    heat_model,
    (x, t),
    T,
    p0=[100.0, 1.0],
    bounds=([0, 0.0001], [200, 5])
)

amplitude, estimated_alpha = params

print("INVERSE ESTIMATION")
print("------------------")
print("Estimated amplitude:", amplitude)
print("Estimated alpha:", estimated_alpha)
