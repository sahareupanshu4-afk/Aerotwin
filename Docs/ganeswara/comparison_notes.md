# Analytical vs Finite Difference Comparison

## Objective
Compare the trained Physics-Informed Neural Network (PINN) with the analytical solution and evaluate its prediction accuracy.

## Configuration
- Diffusion coefficient (alpha): 0.1
- Grid size: 100 x 100
- Y coordinate: 0.5
- Z coordinate: 0.5

## Evaluation Metrics

| Metric | Result |
|---|---:|
| Mean Absolute Error (MAE) | 0.00209962 |
| Root Mean Square Error (RMSE) | 0.00216854 |
| Maximum Error | 0.00454487 |

## Observation
The trained PINN produces predictions close to the analytical solution. The low MAE and RMSE indicate good prediction accuracy.

## Conclusion
The comparison demonstrates that the trained PINN approximates the analytical temperature distribution with relatively small prediction errors.
