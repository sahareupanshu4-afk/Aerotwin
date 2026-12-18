# 1D Heat Equation – Analytical Solution

## 1. Heat Equation

The one-dimensional heat equation is:

$$
\frac{\partial u}{\partial t}
=
\alpha \frac{\partial^2 u}{\partial x^2}
$$

Where:
- u = Temperature
- t = Time
- x = Position
- α = Thermal diffusivity

## 2. Initial Condition

$$
u(x,0)=\sin\left(\frac{\pi x}{L}\right)
$$

## 3. Boundary Conditions

$$
u(0,t)=0
$$

$$
u(L,t)=0
$$

## 4. Analytical Solution

For these initial and boundary conditions:

$$
u(x,t)=
\sin\left(\frac{\pi x}{L}\right)
e^{-\alpha\left(\frac{\pi}{L}\right)^2t}
$$

This equation gives the temperature at any position and time.

## 5. Worked Example

Given:

- α = 0.1
- L = 1
- x = 0.5
- t = 1

Substitute into the analytical solution:

$$
u(0.5,1)=
\sin(\pi \times 0.5)e^{-0.1\pi^2}
$$

$$
u(0.5,1)=1\times e^{-0.98696}
$$

$$
\boxed{u(0.5,1)\approx 0.3727}
$$

## 6. Conclusion

The analytical solution calculates temperature at different positions and times. It can be used as a reference to compare the results of the PINN model.