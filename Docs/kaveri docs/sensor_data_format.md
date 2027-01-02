
# AeroTwin Sensor Data Format

## 1. CSV File

File: `data/sensor_data.csv`

The sensor dataset uses the following columns:

| Column | Description | Units |
|---|---|---|
| x | Position along the blade | Normalized (0–1) |
| t | Time | Normalized (0–1) |
| temperature | Measured temperature | Arbitrary temperature units |

## 2. Dataset Details

- Number of data rows: 1000 (excluding header)
- Number of x points: 50
- Number of time points: 20
- True thermal diffusivity (alpha): 1.0
- Peak temperature: 100
- Noise standard deviation: 0.5
- Random seed: 42

## 3. Analytical Temperature Formula

The synthetic sensor temperatures are generated using:

T(x,t) = 100 * sin(pi * x) * exp(-alpha * pi^2 * t) + noise

The true alpha value is 1.0.

## 4. CSV Header

The agreed and final CSV format is:

```text
x,t,temperature
```

The same column names are used in `data/generate_sensor_data.py` to ensure consistent output whenever the CSV is regenerated.

## 5. Purpose

This sensor dataset is used for the inverse problem, where the PINN estimates thermal diffusivity from the sensor readings.

The estimated alpha is compared with the true value of 1.0.
