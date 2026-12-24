
# Classical Curve Fitting for Thermal Diffusivity Estimation

## 1. Objective
The objective is to estimate thermal diffusivity (alpha)
from sensor_data.csv using classical curve fitting with
SciPy and compare the result with the PINN estimate.

## 2. Dataset Description
- Dataset: data/sensor_data.csv
- Total readings: 1000
- Input columns: x, y, z, t
- Target column: T (temperature)
- Sensor coordinates: y = 0.5, z = 0.5

## 3. Analytical Solution

The one-dimensional heat equation analytical solution is:

T(x,t) = A * sin(pi*x/L) * exp(-alpha*(pi/L)^2*t)

Where:
- A = amplitude
- alpha = thermal diffusivity
- L = domain length (1.0)
- x = spatial coordinate
- t = time

## 4. Methodology

1. Loaded sensor_data.csv using Pandas.
2. Extracted x, t and T columns.
3. Removed invalid numerical readings.
4. Implemented the analytical heat equation.
5. Applied scipy.optimize.curve_fit.
6. Estimated amplitude and thermal diffusivity.
7. Calculated MAE and RMSE.

## 5. Classical Curve Fitting Results

- Total readings: 1000
- Estimated amplitude: 100.03856839
- Estimated alpha: 1.00073734
- MAE: 0.39095916
- RMSE: 0.49451273


## 6. Comparison with Existing Methods

| Method | Estimated Alpha | Description |
|---|---:|---|
| Grid Search Validation | 0.997300 | Previous classical method |
| SciPy Curve Fitting | 1.000737 | Current implementation |
| PINN Training | 0.100000 | Fixed training parameter |

The grid search and SciPy curve fitting estimates are
very close, with an absolute difference of approximately
0.003437.

Note: The PINN training script currently uses a fixed
alpha of 0.1. It does not independently estimate alpha.
Therefore, this value is a training configuration rather
than an inverse PINN prediction.

## 7. Conclusion

Classical curve fitting was successfully implemented
using scipy.optimize.curve_fit.

The method estimated thermal diffusivity as 1.00073734
from 1000 sensor readings.

The result is consistent with the previous grid search
estimate of 0.9973.

This demonstrates that two independent classical
optimization approaches produce similar estimates.

The existing PINN uses a fixed alpha of 0.1, so an
inverse PINN implementation would be required for a
direct comparison of learned alpha values.
