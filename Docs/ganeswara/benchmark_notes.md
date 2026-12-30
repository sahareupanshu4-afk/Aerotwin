# Week 4 - FD vs PINN Benchmark

## Objective
Compare the computational performance and prediction accuracy
of the Finite Difference solver and the trained PINN model.

## Configuration
- Grid size: 101
- Evaluation points: 303
- Diffusion coefficient: 0.1
- Evaluation times: 0.01, 0.02, 0.05
- Y coordinate: 0.5
- Z coordinate: 0.5
- Device: CPU
- Repetitions: 5

## Results

| Metric | Result |
|---|---:|
| FD execution time | 0.00080330 sec |
| PINN inference time | 0.00294460 sec |
| FD/PINN ratio | 0.2728 |
| MAE | 0.00137136 |
| RMSE | 0.00174862 |

## Observations
1. Both methods completed successfully.
2. Both methods use the same initial and boundary conditions.
3. Finite Difference was approximately 3.67 times faster in this CPU test.
4. PINN timing represents inference only and excludes training.
5. PINN predictions were close to the Finite Difference reference.

## Conclusion
For this experiment, the Finite Difference method was faster
than PINN inference on the CPU.

The MAE of 0.00137136 and RMSE of 0.00174862 indicate
a small prediction difference between the methods.

The results apply to this specific grid size and configuration.
Further testing with larger grids and different hardware is
required to evaluate scalability.
