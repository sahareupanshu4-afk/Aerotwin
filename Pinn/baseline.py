
import numpy as np

def analytical_solution(x, t, alpha=0.1, L=1.0):
    """
    Calculate the analytical solution
    of the 1D heat equation.
    """

    x = np.asarray(x, dtype=float)

    u = np.sin(np.pi * x / L) * np.exp(
        -alpha * (np.pi / L) ** 2 * t
    )

    return u


# Example usage
if __name__ == "__main__":
    x = 0.5
    t = 1.0

    result = analytical_solution(x, t)

    print("Analytical Solution:", result)
