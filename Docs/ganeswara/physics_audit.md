
# AeroTwin – PINN Physics Audit

## 1. Objective

To evaluate the trained Physics-Informed Neural Network (PINN) by comparing its predictions with the analytical solution and checking its governing PDE residual.

## 2. Governing Equation

The project uses the three-dimensional heat equation:

\[
T_t = \alpha (T_{xx} + T_{yy} + T_{zz})
\]

Thermal diffusivity:

\[
\alpha = 0.1
\]

## 3. PINN Architecture

- Model: Fully Connected Neural Network
- Input: x, y, z, t
- Hidden layers: 4
- Neurons per layer: 64
- Activation: Tanh
- Checkpoint: Pinn/pinn.pt
- Input domain: [0, 1] for all variables

## 4. Analytical Baseline

The analytical reference solution is:

\[
T(x,t) = \sin(\pi x)e^{-\alpha\pi^2t}
\]

The comparison uses y = 0.5 and z = 0.5.

## 5. PINN Validation

### 5.1 PINN vs Analytical Baseline

The trained model loaded from `Pinn/pinn.pt` is compared with the analytical solution.

- Grid: 100 × 100
- Thermal diffusivity: 0.1
- Metrics: MAE, RMSE and Maximum Absolute Error.
- MAE: 0.00209962
- RMSE: 0.00216854
- Maximum Error: 0.00454487

Results are available in `comparison_metrics.txt`.

Plot: `comparison_plot.png`

### 5.2 Physics Residual Validation

The PDE residual is calculated using the trained PINN and PyTorch automatic differentiation through `pde_residual()`.

- Grid: 51 × 51
- Thermal diffusivity: 0.1
- Method: Automatic differentiation
- Model: Trained checkpoint (`Pinn/pinn.pt`)

Results are available in `residual_metrics.txt`.
- Mean Absolute Residual: 0.00266989
- Maximum Absolute Residual: 0.01481298
- RMS Residual: 0.00338862
- Validation: Numerical results recorded; maximum residual exceeds 0.01.
Plot: `residual_map.png`

### 5.3 Error Analysis

The absolute prediction error is calculated between the trained PINN and analytical baseline.

\[
Error = |T_{analytical} - T_{PINN}|
\]

The evaluation uses:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- Maximum Absolute Error

Results are available in `error_metrics.txt`.

Plot: `error_map.png`

## 6. Conclusion

The trained PINN is evaluated against the analytical heat equation solution. Its PDE residual is calculated using automatic differentiation, providing a physics-based validation of the trained model.

The numerical metrics are stored in the corresponding result files.
