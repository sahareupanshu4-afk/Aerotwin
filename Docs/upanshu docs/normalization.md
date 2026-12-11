# Input Normalization Notes

## What is it?
Before the inputs (x, y, z, t) go into the neural network,
we scale each one to the range -1 to 1.

## Why do we do it?
The inputs have very different sizes. For example, position may be 0 to 1,
but time may be 0 to 10 seconds. When inputs differ so much, the network
trains slowly and badly. Scaling puts them all on the same range.

## How does it work?
scaled = 2 * (value - lower_bound) / (upper_bound - lower_bound) - 1

- lower_bound (lb) = smallest value of the input
- upper_bound (ub) = largest value of the input

## Where is it in the code?
In `PINN.forward()` in `pinn/model.py`. The bounds lb and ub are saved
inside the model, so they travel with it.

## Does it affect the physics?
No. The derivatives for the heat equation are still taken with respect to
the original x and t, and PyTorch handles the scaling automatically.