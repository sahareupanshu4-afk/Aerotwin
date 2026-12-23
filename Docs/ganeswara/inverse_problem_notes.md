# Inverse Problem Notes

## 1. Objective

The objective is to estimate thermal diffusivity (alpha) from sensor temperature measurements using a Physics-Informed Neural Network (PINN).

## 2. Inverse Problem

In the forward problem, thermal diffusivity is known and temperature is calculated.

In the inverse problem, temperature measurements are available, and thermal diffusivity must be estimated.

## 3. Sensor Data

The provided dataset contains:

- 1000 temperature readings
- 50 spatial positions
- 20 time points
- Columns: x, t, temperature

## 4. Analytical Solution

The analytical model used for validation is:

T(x,t) = A sin(pi*x) exp(-alpha*pi^2*t)

## 5. Estimated Parameters

Based on sensor data validation:

- Estimated thermal diffusivity: 0.997300
- Estimated amplitude: 99.864751
- Residual standard deviation: 0.494054

The estimated alpha is close to 1.0, and the residual standard deviation is close to 0.5.

These values are estimates and should be confirmed against the original sensor data generation settings.

## 6. Inverse PINN Approach

The inverse PINN will:

1. Accept spatial position and time as inputs.
2. Predict temperature.
3. Compare predicted temperatures with sensor measurements.
4. Calculate data loss and physics loss.
5. Update the trainable thermal diffusivity parameter.
6. Estimate alpha by minimizing the combined loss.

## 7. Conclusion

Sensor data validation provides an initial estimate of thermal diffusivity. The estimated value can be used to check the inverse PINN training results.