# Week 4 - FD vs PINN Benchmark

## 1. Objective
Compare the execution time and prediction accuracy of the Finite Difference (FD) solver and the trained Physics-Informed Neural Network (PINN).

## 2. Experimental Configuration
- Grid size: 101
- Evaluation points: 303
- Number of time levels: 3
- Diffusion coefficient (alpha): 0.1
- Evaluation times: 0.01, 0.02, 0.05
- Y coordinate: 0.5
- Z coordinate: 0.5
- Device: CPU
- Repetitions: 5
- Runtime statistic: Median of 5 repetitions

## 3. Benchmark Results

| Metric | Result |
|---|---:|
| FD execution time | 0.00308910 seconds |
| PINN inference time | 0.00948150 seconds |
| FD/PINN ratio (FD runtime / PINN runtime) | 0.3258 |
| MAE | 0.00137136 |
| RMSE | 0.00174862 |

## 4. Observations
1. Both methods completed successfully.
2. Both methods were evaluated at the same 101 spatial grid points and 3 time levels.
3. The FD solver took approximately 3.09 milliseconds.
4. PINN inference took approximately 9.48 milliseconds.
5. The FD solver was approximately 3.07 times faster in this CPU experiment.
6. The MAE and RMSE show a small difference between PINN predictions and the FD reference.
7. PINN inference timing excludes model training.

## 5. Interpretation and Limitations
The FD solver advances the numerical solution through time to obtain the requested snapshots. The PINN directly predicts the requested space-time points using its trained model. Therefore, the two measured workloads are not identical.

The timing comparison is specific to this implementation, grid size, hardware, and configuration. It should not be interpreted as a universal performance ranking.

## 6. Conclusion
In this experiment, the Finite Difference solver was faster than PINN inference on the CPU.

The PINN produced predictions with an MAE of 0.00137136 and an RMSE of 0.00174862 relative to the FD reference.

Further experiments with larger grids, different time levels, and different hardware are needed to evaluate scalability and performance.

## 7. Output Files
- `benchmark_results.txt` - Detailed benchmark output.
- `benchmark_results.csv` - Structured benchmark measurements.
- `benchmark_comparison.png` - Execution-time comparison chart.
