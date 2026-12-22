
import numpy as np
import pandas as pd


def generate_sensor_data():
    # Generate position and time values
    x = np.linspace(0, 1, 50)
    t = np.linspace(0, 1, 20)

    X, T = np.meshgrid(x, t)

    # Synthetic temperature using a simple 1D heat equation solution
    temperature = 100 * np.exp(-np.pi**2 * T) * np.sin(np.pi * X)

    # Add small random noise
    noise = np.random.normal(0, 0.5, temperature.shape)
    temperature = temperature + noise

    # Create sensor data
    data = pd.DataFrame({
        "x": X.flatten(),
        "t": T.flatten(),
        "temperature": temperature.flatten()
    })

    # Save as CSV
    data.to_csv("data/sensor_data.csv", index=False)

    print("Sensor data generated successfully!")


if __name__ == "__main__":
    generate_sensor_data()
