# **1D Heat Equation – Simple Notes**

## **1. Introduction**

The 1D Heat Equation explains how heat transfers through a straight object, such as a metal rod, over time.

## **2. Heat Equation**

\\[ \boxed{\frac{\partial u}{\partial t} =\alpha\frac{\partial^2u}{\partial x^2}} \\]

Where:

- \\(u\\) = Temperature
- \\(x\\) = Position
- \\(t\\) = Time
- \\(\alpha\\) = Thermal diffusivity

## **3. Initial Condition**

\\[ u(x,0)=\sin(\pi x) \\]

It represents the initial temperature of the rod.

## **4. Boundary Conditions**

\\[ u(0,t)=0 \\]

\\[ u(1,t)=0 \\]

Both ends of the rod have zero temperature.

## **5. Analytical Solution**

\\[ \boxed{u(x,t)=\sin(\pi x)e^{-\alpha\pi^2t}} \\]

It calculates the temperature at any position and time.

## **6. Simple Example**

Given:

- \\(x=0.5\\)
- \\(t=0.1\\)
- \\(\alpha=1\\)

Substitute the values:

\\[ u(0.5,0.1)=\sin(\pi\times0.5)e^{-\pi^2(0.1)} \\]

\\[ \boxed{u(0.5,0.1)=0.3727} \\]

## **7. Conclusion**

- The heat equation explains heat transfer.
- The analytical solution calculates temperature.
- It helps us check the accuracy of our PINN model.
- It is used as a baseline in the AeroTwin project.