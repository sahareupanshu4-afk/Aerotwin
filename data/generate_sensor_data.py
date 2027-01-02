
import numpy as np
import pandas as pd
from pathlib import Path

# Sensor data settings
TRUE_ALPHA = 1.0
PEAK_TEMPERATURE = 100
NOISE_LEVEL = 0.5


def generate_sensor_data():

    x = np.linspace(0, 1, 50)
    t = np.linspace(0, 1, 20)

    X, T = np.meshgrid(x, t)

    # Analytical temperature solution
    temperature = (
        PEAK_TEMPERATURE
        * np.sin(np.pi * X)
        * np.exp(-TRUE_ALPHA * np.pi**2 * T)
    )

    # Add sensor noise
    rng = np.random.default_rng(seed=42)
    noise = rng.normal(0, NOISE_LEVEL, temperature.shape)
    temperature = temperature + noise

    # Create sensor data with consistent column names
    data = pd.DataFrame({
        "x": X.flatten(),
        "t": T.flatten(),
        "temperature": temperature.flatten()
    })

    # Save CSV in the data folder
    output_path = Path(__file__).resolve().parent / "sensor_data.csv"
    data.to_csv(output_path, index=False)

    print("Sensor data generated successfully!")
    print("Columns:", list(data.columns))
    print("Total sensor readings:", len(data))


if __name__ == "__main__":
    generate_sensor_data()
