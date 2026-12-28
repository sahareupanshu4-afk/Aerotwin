
# Week 4 - FD vs PINN Benchmark

## Objective
Compare the computational performance and prediction accuracy
of the Finite Difference solver and the trained PINN model.

## Configuration
- Grid size: 101
- Evaluation points: 303
- Diffusion coefficient: 0.1
- Evaluation times: 0.01, 0.02, 0.05
- Device: CPU
- Repetitions: 5

## Results

| Metric | Result |
|---|---:|
| FD execution time | 0.00093090 sec |
| PINN inference time | 0.00157410 sec |
| FD/PINN ratio | 0.5914 |
| MAE | 0.00137136 |
| RMSE | 0.00174862 |

## Observations
1. Both methods completed successfully.
2. The measured prediction difference was small.
3. Finite Difference was faster in this particular test.
4. PINN timing represents inference only and excludes training.
5. Further testing on larger grids is required to compare scalability.

## Conclusion
The benchmark provides an initial comparison between
the trained PINN and Finite Difference solver.
The results should be interpreted after confirming that
both methods use identical physical conditions.
