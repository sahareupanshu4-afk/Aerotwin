# Inverse Problem: Learning Alpha from Sensor Data

## What I did
I made the thermal diffusivity (alpha) a value the PINN learns. The network
starts with a wrong guess (alpha = 0.5) and learns alpha together with its
weights from four things: the heat equation, the initial condition, the
boundary condition and Kaveri's sensor data (1000 readings: x, t, temperature,
peak 100, noise 0.5). The temperature is divided by 100 before training.
The true alpha in the data is 1.0.

## Result (one run, 5000 steps)
| Step | Alpha | Physics loss | Data loss |
|---|---|---|---|
| 1 | 0.5000 | 5.60e-03 | 9.18e-02 |
| 1000 | 0.6970 | 7.14e-04 | 1.02e-03 |
| 3000 | 0.9404 | 9.71e-05 | 5.82e-05 |
| 5000 | 0.9685 | 1.33e-04 | 3.33e-05 |

Estimated alpha: 0.968. True alpha: 1.0. Relative error: 3.2%.

## What I noticed
- Alpha barely changes in the first 500 steps and then moves toward 1.0.
- The data loss ends near the noise level (0.005 squared = 2.5e-05), so the
  network fits the data about as well as the noise allows.
- Alpha was still rising at step 5000, so the run was not fully converged.

## Limits
- One run, one random seed, one noise level.
- The data comes from a simple 1D solution with known alpha.

## Next
Repeat with more steps, several seeds, different noise levels and different
starting guesses for alpha.

## Experiment: seeds, noise levels and starting guesses
I repeated the inverse problem 18 times: 3 random seeds, 3 noise levels
(standard deviation 0.5, 2.0 and 5.0 on a peak temperature of 100) and 2
starting guesses for alpha (0.5 and 2.0). Each run used 5000 steps and
freshly generated sensor data (50 positions x 20 times). The true alpha is 1.0.

| Noise | Start guess | Mean alpha | Std | Mean error |
|---|---|---|---|---|
| 0.5 | 0.5 | 0.9740 | 0.0081 | 2.6% |
| 0.5 | 2.0 | 0.9895 | 0.0040 | 1.0% |
| 2.0 | 0.5 | 0.9704 | 0.0120 | 3.0% |
| 2.0 | 2.0 | 0.9872 | 0.0045 | 1.3% |
| 5.0 | 0.5 | 0.9686 | 0.0239 | 3.1% |
| 5.0 | 2.0 | 0.9825 | 0.0164 | 1.7% |

## What I found
- All 18 runs ended between 0.945 and 0.997, so the error was at most 5.5%.
  The average error over all runs was about 2.1%.
- Both starting guesses converged toward 1.0, so the method does not depend
  much on a good starting value.
- Starting at 2.0 gave better results than starting at 0.5 at every noise level.
- Higher noise made the results more spread out, but the average error rose
  only slightly. The gap between the two lower noise levels is within the
  variation between seeds.
- Every estimate was a little below 1.0, even the runs that started above it.
  This suggests a small bias of 1 to 3%. I have not found the cause yet.

## Limits
- Only 3 seeds per setting, so the standard deviations are rough.
- One test problem, one true alpha, one network size and 5000 steps.
- The data was generated from the exact solution with Gaussian noise.

## Next
- Try longer training and different loss weights to see whether the small
  downward bias goes away.