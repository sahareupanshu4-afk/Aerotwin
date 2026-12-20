# Training the PINN

## What I did
I trained the PINN on the test problem: the heat equation with alpha = 0.1,
starting temperature sin(pi * x), and temperature 0 at x = 0 and x = 1.
The network has 64 neurons in each of 4 hidden layers (best size from the
layer experiment). Each step uses 1000 new random points and the total loss
is physics loss + initial loss + boundary loss, all with weight 1. I used the
Adam optimizer with a learning rate of 1e-3 for 5000 steps.

## Results
| Step | Total | Physics | Initial | Boundary |
|---|---|---|---|---|
| 1 | 7.41e-01 | 1.33e-03 | 7.11e-01 | 2.92e-02 |
| 1000 | 2.94e-04 | 2.04e-04 | 4.50e-05 | 4.51e-05 |
| 3000 | 2.89e-05 | 1.97e-05 | 4.50e-06 | 4.74e-06 |
| 5000 | 2.07e-05 | 1.27e-05 | 3.67e-06 | 4.31e-06 |

Relative error against the exact solution: 4.97e-03 (about 0.5%), measured
on 5000 new random points.

## What I noticed
- At the start, the initial condition loss was the biggest, because the
  untrained network does not match the starting temperature.
- All three losses went down together, so I did not need to change the weights.
- The loss goes up and down a little, because every step uses new random points.

## Limits
- I ran it once with one random seed.
- The test problem is simple and smooth, so the real blade may be harder.
- The error was measured in the same cube used for training. I still need to
  test regions with no training data for the physics audit.

## Next
- Compare with the baseline solver (Ganeswara) using error maps.
- Share the trained model with Kaveri so /predict uses real predictions.