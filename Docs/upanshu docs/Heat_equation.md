# Heat Equation Notes

## What is it?
The heat equation tells us how temperature changes over time and space.

∂T/∂t = α (∂²T/∂x² + ∂²T/∂y² + ∂²T/∂z²)

## What do the symbols mean?
- T = temperature
- t = time
- x, y, z = position on the turbine blade
- α = how fast the material spreads heat

## In simple words
Heat moves from hot places to cold places. So a hot spot cools down,
and a cold spot warms up.

## How we use it in AeroTwin
1. The neural network predicts the temperature T.
2. We check if the prediction follows the heat equation.
3. If it doesn't, the loss goes up, so the network learns to follow the physics.