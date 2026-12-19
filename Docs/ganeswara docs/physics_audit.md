
# Physics Audit – AeroTwin

## 1. Objective

The objective of this physics audit is to compare
the PINN prediction with the analytical baseline
solution and verify the heat equation residual.

## 2. Governing Equation

The project uses the one-dimensional heat equation:

u_t = alpha * u_xx

Where:
- u_t represents the time derivative.
- u_xx represents the second spatial derivative.
- alpha represents thermal diffusivity.

## 3. Error Map Analysis

The error map compares:
- Analytical baseline solution.
- PINN prediction.
- Absolute error between both solutions.

Absolute error is calculated as:

Error = |Baseline - PINN Prediction|

Dummy PINN values are currently used because
the actual PINN model is not yet trained.

## 4. Residual Check

The physics residual is calculated using:

R = u_t - alpha * u_xx

A residual close to zero indicates that the
prediction approximately satisfies the heat equation.

Numerical finite differences are used for this
initial residual check.

## 5. Current Status

- [x] Analytical baseline comparison.
- [x] Dummy PINN prediction.
- [x] Absolute error map.
- [x] Residual calculation.
- [x] Physics audit documentation.
- [ ] Replace dummy values with trained PINN predictions.
- [ ] Perform final physics validation.

## 6. Conclusion

The error map and residual check provide an
initial method for evaluating the physical
consistency of the AeroTwin model.

Final validation will be performed after
the PINN model is trained.
