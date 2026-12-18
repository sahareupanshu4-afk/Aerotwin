
import numpy as np

def finite_difference(alpha=0.01, length=1.0,
                       total_time=0.1, nx=21, nt=1000):

    dx = length / (nx - 1)
    dt = total_time / nt

    r = alpha * dt / (dx ** 2)

    if r > 0.5:
        raise ValueError("Stability condition not satisfied")

    x = np.linspace(0, length, nx)

    u = np.sin(np.pi * x)

    for _ in range(nt):
        u_new = u.copy()

        for i in range(1, nx - 1):
            u_new[i] = u[i] + r * (
                u[i+1] - 2*u[i] + u[i-1]
            )

        u_new[0] = 0
        u_new[-1] = 0

        u = u_new

    return x, u


if __name__ == "__main__":
    x, temperature = finite_difference()

    print("Position:", x)
    print("Temperature:", temperature)
