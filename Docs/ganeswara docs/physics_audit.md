# Physics Audit – AeroTwin

## 1. Introduction

The Physics Audit is performed to verify whether the Physics-Informed Neural Network (PINN) follows the 1D heat equation correctly.

The main objective is to evaluate the physical consistency of the predicted temperature distribution by comparing it with the analytical baseline solution and calculating the PDE residual.

## 2. What We Check

The following validations are performed:

1. **Baseline Comparison:** Compare the analytical baseline solution with the PINN predicted temperature.
2. **Error Map:** Calculate the absolute difference between the baseline and PINN prediction.
3. **Physics Residual:** Verify whether the predicted temperature satisfies the 1D heat equation.
4. **Residual Statistics:** Calculate mean absolute residual, maximum absolute residual and RMS residual.
5. **Boundary Behaviour:** Check whether the temperature prediction follows the expected boundary conditions.

## 3. How We Check

### 3.1 Baseline Comparison

The analytical solution is used as a reference to evaluate the PINN prediction.

The temperature distributions are compared over spatial and time coordinates.

### 3.2 Error Map

The absolute error is calculated using:

Error = |Baseline - PINN Prediction|

Three plots are generated:

- Analytical baseline solution.
- Dummy PINN prediction.
- Absolute error map.

A smaller error indicates better agreement between the baseline and PINN prediction.

### 3.3 Physics Residual Check

The 1D heat equation is:

u_t = alpha * u_xx

The PDE residual is:

R = u_t - alpha * u_xx

Where:

- u_t represents the first derivative of temperature with respect to time.
- u_xx represents the second derivative of temperature with respect to position.
- alpha represents thermal diffusivity.

NumPy numerical differentiation is used to calculate the derivatives.

The residual is evaluated across the spatial and time grid.

### 3.4 Residual Statistics

Three statistical measurements are calculated:

- Mean Absolute Residual.
- Maximum Absolute Residual.
- Root Mean Square (RMS) Residual.

Boundary points are excluded from the residual statistics to reduce the influence of numerical differentiation near the edges.

## 4. Expected Results

| Validation | Expected Result |
|---|---|
| Baseline comparison | PINN prediction close to analytical solution |
| Error map | Small absolute error |
| Mean residual | Close to zero |
| Maximum residual | As small as possible |
| RMS residual | Low residual value |
| Boundary conditions | Temperature satisfies specified boundaries |

The dummy PINN prediction is currently used for preliminary testing. Once actual PINN training is completed, the trained model predictions will replace the dummy values.

The residual threshold of 0.01 is used as a preliminary validation criterion, not a universal accuracy guarantee.

## 5. Files and Outputs

The following files are used for physics validation:

- `Pinn/error_map.py` – Generates baseline, dummy PINN and absolute error plots.
- `Pinn/residual_check.py` – Calculates PDE residual and residual statistics.
- `Docs/ganeswara docs/error_map.png` – Stores the error visualization.
- `Docs/ganeswara docs/residual_map.png` – Stores the residual visualization.

## 6. Error Identification

Possible issues identified during validation include:

1. Large differences between baseline and PINN predictions.
2. High PDE residual values.
3. Incorrect temperature behaviour near boundaries.
4. Numerical differentiation errors.
5. Predictions that do not follow the expected heat equation behaviour.

These observations help identify areas requiring improvement in the PINN model.

## 7. Conclusion

The Physics Audit provides a systematic approach to checking the accuracy and physical consistency of the PINN model.

By using baseline comparison, error maps and PDE residual analysis, the model can be evaluated before and after training.

The current scripts use dummy PINN predictions for preliminary validation. Final validation will be performed using the trained PINN model.