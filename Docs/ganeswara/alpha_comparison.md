# Week 3 – Day 3: Classical Curve Fit vs Inverse PINN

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
- RMSE: 0.682619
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