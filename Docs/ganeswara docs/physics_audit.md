# AeroTwin – PINN Physics Audit

## 1. Objective

To compare the trained Physics-Informed Neural Network (PINN) with the analytical solution of the one-dimensional heat equation.

## 2. Governing Equation

The project uses the one-dimensional heat equation:

\[
u_t = \alpha u_{xx}
\]

Thermal diffusivity: \(\alpha = 0.1\)

## 3. Analytical Baseline

The analytical solution is:

\[
u(x,t) = \sin(\pi x)\exp(-\alpha\pi^2t)
\]

## 4. PINN Model

- Architecture: Fully Connected Neural Network
- Input: x, y, z, t
- Hidden Layers: 4
- Neurons per Layer: 64
- Activation: Tanh
- Checkpoint: `Pinn/pinn.pt`

## 5. Error Map Visualizations

The trained PINN predictions were compared with the analytical baseline on a 100 × 100 spatial-temporal grid.

The y and z coordinates were fixed at 0.5.

Absolute error is calculated as:

\[
E(x,t)=|u_{PINN}(x,t)-u_{analytical}(x,t)|
\]

### 5.1 PINN vs Analytical Error Map

![PINN Error Map](error_map.png)

### 5.2 PINN vs Baseline Comparison

![Comparison Plot](comparison_plot.png)

### 5.3 Physics Residual Map

![Residual Map](residual_map.png)

## 6. Error Metrics

The following metrics were calculated by comparing the trained PINN predictions with the analytical baseline.

| Metric | Result |
|---|---:|
| Mean Absolute Error (MAE) | 0.00209962 |
| Root Mean Squared Error (RMSE) | 0.00216854 |
| Maximum Absolute Error | 0.00454487 |

### Observations

- The PINN predictions are close to the analytical baseline on the evaluated grid.
- The MAE and RMSE indicate small average prediction errors.
- The maximum absolute error represents the largest observed prediction difference.

## 7. Conclusion

The trained PINN was successfully evaluated against the analytical solution of the one-dimensional heat equation.

The computed error metrics show good agreement between the two solutions on the evaluated spatial-temporal grid.

The generated error maps provide a visual representation of the prediction differences and help evaluate the accuracy of the trained PINN model.
