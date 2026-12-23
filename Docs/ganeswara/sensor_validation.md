# Sensor Data Validation

## 1. Objective

To validate the sensor readings provided for the inverse heat equation problem by comparing them with the analytical solution.

## 2. Dataset Details

- Total readings: 1000
- Number of sensor positions: 50
- Number of time points: 20
- Spatial range (x): 0 to 1
- Time range (t): 0 to 1
- CSV columns: `x`, `t`, `temperature`

**Note:** The current CSV uses a 1D format with three columns, rather than the expected `x,y,z,t,T` format.

## 3. Analytical Model

The sensor data was compared with:

T(x,t) = A sin(pi*x) exp(-alpha*pi^2*t)

Here, A represents the amplitude and alpha represents thermal diffusivity.

## 4. Validation Results

| Metric | Result |
|---|---:|
| Estimated alpha | 0.997300 |
| Estimated amplitude | 99.864751 |
| MAE | 0.395369 |
| RMSE | 0.493884 |
| Residual standard deviation | 0.494054 |

## 5. Observations

- The estimated thermal diffusivity is approximately 1.0.
- The residual standard deviation is approximately 0.5.
- The results suggest that the dataset may have been generated using alpha = 1.0 and Gaussian noise with standard deviation 0.5.
- These generation parameters must be confirmed with the dataset creator.

## 6. Conclusion

The sensor dataset was successfully loaded and validated against the analytical heat equation. The estimated parameters provide an initial reference for the inverse PINN problem.