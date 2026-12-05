# 1D Heat Equation – Analytical Solution

## 1. Introduction

The 1D heat equation is a partial differential equation (PDE) that describes how temperature changes over time and along a one-dimensional object, such as a thin rod.

It explains how heat flows from regions of higher temperature to regions of lower temperature.

## 2. Governing Equation

The one-dimensional heat equation is:

\[
\frac{\partial T}{\partial t}
=
\alpha \frac{\partial^2 T}{\partial x^2}
\]

Where:

- T(x,t) = Temperature at position x and time t.
- t = Time.
- x = Position along the rod.
- α = Thermal diffusivity.

Thermal diffusivity is defined as:

\[
\alpha = \frac{k}{\rho c_p}
\]

Where:

- k = Thermal conductivity.
- ρ = Density of the material.
- cₚ = Specific heat capacity.

## 3. Initial and Boundary Conditions

Consider a rod of length L.

### Initial condition

The initial temperature distribution is:

\[
T(x,0)=f(x)
\]

It specifies the temperature of the rod at the starting time.

### Boundary conditions

Assume both ends of the rod are maintained at zero temperature:

\[
T(0,t)=0
\]

\[
T(L,t)=0
\]

These are called homogeneous Dirichlet boundary conditions.

## 4. Analytical Solution Using Separation of Variables

Assume the solution can be written as:

\[
T(x,t)=X(x)G(t)
\]

Substitute into the heat equation:

\[
X(x)G'(t)=\alpha X''(x)G(t)
\]

Divide by αXG:

\[
\frac{G'}{\alpha G}=\frac{X''}{X}=-\lambda
\]

This gives two ordinary differential equations.

### Spatial equation

\[
X''+\lambda X=0
\]

Applying the boundary conditions gives:

\[
X_n(x)=\sin\left(\frac{n\pi x}{L}\right)
\]

### Time equation

\[
G'+\alpha\lambda G=0
\]

Its solution is:

\[
G_n(t)=e^{-\alpha(n\pi/L)^2t}
\]

## 5. Final Analytical Solution

Combining the spatial and time solutions gives:

\[
T(x,t)=
\sum_{n=1}^{\infty}
b_n
\sin\left(\frac{n\pi x}{L}\right)
e^{-\alpha(n\pi/L)^2t}
\]

The Fourier coefficients are:

\[
b_n=\frac{2}{L}\int_0^L
f(x)\sin\left(\frac{n\pi x}{L}\right)dx
\]

This solution describes the temperature distribution along the rod at any time.

## 6. Physical Interpretation

- The sine functions describe the spatial temperature distribution.
- The exponential term describes how temperature changes with time.
- Higher-frequency modes decay faster.
- Thermal diffusivity determines how quickly heat spreads through the material.

## 7. Applications

1. Heat transfer in metal rods.
2. Thermal analysis of engineering materials.
3. Temperature prediction in mechanical systems.
4. Thermal management in electronic devices.
5. Scientific simulations using Physics-Informed Neural Networks (PINNs).

## 8. Connection to AeroTwin and PINNs

In the AeroTwin project, the heat equation can be used as a physics-based problem for understanding Physics-Informed Neural Networks.

A neural network can approximate the temperature:

\[
T_\theta(x,t)
\]

The physics residual is:

\[
r_\theta=
\frac{\partial T_\theta}{\partial t}
-
\alpha\frac{\partial^2 T_\theta}{\partial x^2}
\]

A PINN is trained to minimize this residual along with initial and boundary condition errors.

This helps the neural network learn solutions that satisfy the governing physical equation.

## 9. Conclusion

The 1D heat equation is an important mathematical model for heat transfer. Its analytical solution can be obtained using separation of variables and Fourier series. It also provides a useful foundation for solving physical problems using Physics-Informed Neural Networks.