# Initial and Boundary Conditions

## Why do we need them?
The heat equation says how heat moves, but it does not say what the
temperature is. Many different temperature patterns follow the same
equation. It is like a rule for how a ball rolls: you also need to know
where the ball starts to know where it ends up.

So we give the network two more facts:
1. Initial condition: the temperature at the start (t = 0).
2. Boundary condition: the temperature at the edges of the object.

Together with the heat equation, these pick out one correct answer.

## Our test problem
We use the same simple problem as the baseline solver, so we can compare
results:
- Initial condition: T(x, y, z, 0) = sin(pi * x). The object starts warm
  in the middle and cold at the ends.
- Boundary condition: T = 0 on the faces x = 0 and x = 1, at all times.
  The two ends are kept cold.
- The real turbine blade will have different conditions later.

The exact answer to this problem is known:
T(x, t) = sin(pi * x) * exp(-alpha * pi^2 * t)
The heat slowly leaks out of the cold ends, so the temperature fades over time.

## The three losses
The network is trained to make three numbers small. Each one is the average
of the squared error.

1. Physics loss (pde_loss): at random points inside the object, the heat
   equation should hold. The residual is dT/dt - alpha * (T_xx + T_yy + T_zz).
   If the network follows the physics, the residual is 0.
2. Initial loss (ic_loss): at t = 0, the network's temperature should match
   sin(pi * x).
3. Boundary loss (bc_loss): on the faces x = 0 and x = 1, the network's
   temperature should be 0.

When all three are close to 0, the network has learned the physics, the
starting state and the edges.

## How it works in the code
- Pinn/physics_loss.py: the physics loss, using autograd for the derivatives.
- Pinn/conditions.py:
  - sample(n): makes n random points (x, y, z, t) inside the unit cube.
  - ic_loss: sets t = 0 and compares the network with the starting profile.
  - bc_loss: sets x = 0 and x = 1 and compares the network with 0.
  - all_losses: returns the three losses together.
- The training loop (next step) will add the three losses and let the
  optimizer reduce the total.

## How we check the code (Pinn/test_conditions.py)
1. The exact solution should give all three losses close to 0. This proves
   the formulas are correct.
2. A wrong answer (temperature 1 everywhere) should give a large loss.
   This proves the losses catch mistakes.
3. The losses should be trainable, meaning gradients reach the network's
   weights.

## What is not done yet
- y and z have no boundary conditions in this test problem.
- The real blade conditions (for example hot gas on the surface) are not
  added yet.
- The three losses may need weights (for example a bigger weight on the
  boundary loss) if one of them is harder to reduce. We will test this
  during training.

## Next step
Write the training loop that adds the three losses and trains the network,
then compare the result with the baseline solver.