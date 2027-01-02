# Week 3 - Day 3: Classical Curve Fit vs Inverse PINN

## 1. Objective

To compare the diffusion coefficient alpha estimated using classical curve fitting and a Physics-Informed Neural Network (PINN).

## 2. Experimental Setup

- Sensor dataset: Pinn/sensor_data.csv
- True alpha: 1.0
- PINN architecture: 4 hidden layers with 64 neurons each
- Optimizer: Adam
- Training iterations: 10,000
- Physics equation: 1D heat equation

## 3. Experimental Results

| Method | Estimated Alpha | Percentage Error |
|---|---:|---:|
| Classical Curve Fit (Day 2) | 1.000737 | 0.0737% |
| Sensor Inverse Curve Fit | 0.997303 | 0.2697% |
| Inverse PINN | 0.972965 | 2.7035% |

## 4. PINN Training Results

- Estimated alpha: 0.972965
- True alpha: 1.0
- Percentage error: 2.7035%
- MAE: 0.557483
- RMSE: 0.682618
- Training iterations: 10,000

## 5. Analysis

The classical curve-fitting method estimated alpha as 1.000737, which is very close to the true value.

The inverse curve-fitting experiment on the sensor dataset estimated alpha as 0.997303.

The inverse PINN estimated alpha as 0.972965, resulting in a percentage error of approximately 2.70%.

The PINN successfully recovered alpha within a 6% error range in this experiment.

## 6. Honest Conclusion

Both classical curve fitting and inverse PINN methods successfully estimated the diffusion coefficient.

Classical curve fitting achieved lower estimation error in this experiment. The inverse PINN also recovered alpha with approximately 2.70% error.

The team reported that PINN recovered alpha within 6% across 18 runs, with approximately 2% average error. The present experiment represents one run and should not be treated as an independent verification of that 18-run average.

Note: This experiment uses a newly implemented 1D inverse PINN with trainable alpha. It is separate from the existing 3D forward PINN checkpoint.

Further experiments with different random seeds and training configurations are required to evaluate consistency and improve accuracy.


## 7. Week 3 - Day 5: Finite Difference vs PINN Benchmark

### Objective

The main goal of this experiment was to compare the execution time of the Finite Difference method and the trained PINN model. We also compared their temperature predictions to understand how closely both methods perform.

### Experimental Configuration

- Grid size: 101
- Number of time levels: 3
- Total evaluation points: 303
- Diffusion coefficient: 0.1
- Evaluation times: 0.01, 0.02, 0.05
- Y coordinate: 0.5
- Z coordinate: 0.5
- Device used: CPU
- Number of benchmark runs: 5

### Execution Time Results

| Method | Execution Time |
|---|---:|
| Finite Difference | 0.00080330 seconds |
| PINN Inference | 0.00294460 seconds |

### Prediction Accuracy

| Metric | Result |
|---|---:|
| MAE | 0.00137136 |
| RMSE | 0.00174862 |

### Performance Analysis

From the benchmark results, we observed that the Finite Difference method took approximately 0.8033 milliseconds to complete, while the PINN model took approximately 2.9446 milliseconds to generate its predictions.

The FD/PINN ratio was 0.2728, which means the Finite Difference method was around 3.67 times faster than PINN inference in this experiment.

We also compared the temperature predictions from both methods. The MAE was 0.00137136 and the RMSE was 0.00174862. These results show that the PINN predictions were quite close to the Finite Difference results for the selected evaluation points.

### Conclusion

In this experiment, the Finite Difference method performed faster than the trained PINN model for the selected grid size and CPU configuration.

However, the PINN model also gave temperature predictions that were close to those obtained using the Finite Difference method.

We measured only the PINN inference time and did not include its training time. The performance may vary with different hardware, grid sizes, and input configurations.

### Output File

The benchmark results were saved in:

`Docs/ganeswara/benchmark_results.txt`

---

## 8. Overall Week 3 Conclusion

During Week 3, we worked on classical curve fitting, inverse PINN implementation, alpha estimation, and performance benchmarking.

From the experiments, classical curve fitting estimated the diffusion coefficient with an error of 0.0737%, while the inverse PINN produced an error of 2.7035%.

We also compared the execution time of the Finite Difference method and the trained PINN. For our current CPU experiment, the Finite Difference method was faster.

Overall, this week's work helped us understand how classical numerical methods and PINNs can be used to solve heat-equation problems, estimate the diffusion coefficient, and compare prediction accuracy and computational performance.
