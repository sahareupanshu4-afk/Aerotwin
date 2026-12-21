# Physics Audit

## What I checked
I tested the trained PINN on a fresh grid of points (x from 0 to 1, t from 0
to 1.5, with y = z = 0.5). The PINN was only trained for t from 0 to 1, so
t > 1 is a region with no training data.
At each point I measured:
- the heat equation residual (0 means the physics is obeyed)
- the error against the exact solution

## Results
| | Inside (t <= 1) | Outside (t > 1) |
|---|---|---|
| Mean residual | 2.90e-03 | 1.24e-02 |
| Mean error | 2.10e-03 | 4.32e-03 |

## What I found
- Inside the training range, both the residual and the error are small, so
  the PINN follows the physics well there.
- Outside the training range, the residual is about 4 times larger and the
  error about 2 times larger. The network was never trained there.
- [Add one sentence from audit.png: where is the residual largest?]

## Limits
- This is one slice (y = z = 0.5), one trained model and average values.
- The test problem is simple, so the real blade may be harder.

## What this means
The PINN should only be used for the time range it was trained on. For the
real blade, we need to train on the full time window we want to predict.