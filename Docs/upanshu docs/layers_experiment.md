# Layer Size Experiment

## Goal
See how network size affects how well the PINN fits the known solution
of the 1D heat equation (alpha = 0.1, initial condition sin(pi x)).

## Setup
- 1000 random (x, t) points, 500 training steps, Adam, learning rate 1e-3
- Loss: mean squared error against the analytical solution

## Results
hidden layers params final_loss seconds
    16      2    369 2.01e-03    0.3
    32      3   2305 8.28e-04    0.4
    64      4  12865 4.59e-05    0.6
   128      4  50305 9.86e-05    1.2

## Observations
- The loss dropped as the network grew from 16x2 to 64x4, from 2.0e-03 to
  4.6e-05. A small network does not have enough capacity to fit the solution.
- The largest network (128x4) was not better. Its loss (9.9e-05) was slightly
  higher than 64x4, and it took about twice as long to train (1.2 s vs 0.6 s).
- Best choice: 64 hidden units with 4 layers, which gave the lowest loss at a
  low cost.

  ## Limitations
- Each size was run once with a fixed seed and 500 steps, so the small gap
  between 64x4 and 128x4 could be due to chance or to the larger network
  needing more steps. It does not prove that bigger is worse.
- The loss was measured on the training points, not on separate test points.
- This was a plain data fit. The physics loss comes in Week 2.

## Next
Use 64x4 as the starting size for the physics loss in Week 2.