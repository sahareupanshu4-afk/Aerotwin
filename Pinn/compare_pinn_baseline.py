
import numpy as np
import matplotlib.pyplot as plt

from Pinn.baseline import analytical_solution
from Pinn.finite_difference import finite_difference


def compare_solutions():

    # Generate x values
    x = np.linspace(0, 1, 21)

    # Time
    t = 0.1

    # Baseline solution
    baseline = analytical_solution(x, t)

    # Dummy PINN prediction
    pinn_prediction = baseline + np.random.normal(0, 0.02, len(x))

    # Calculate error
    error = np.abs(baseline - pinn_prediction)

    # Plot comparison
    plt.figure(figsize=(10, 5))

    plt.plot(x, baseline, label="Baseline Solver")
    plt.plot(x, pinn_prediction, '--', label="PINN Prediction")

    plt.xlabel("Position (x)")
    plt.ylabel("Temperature")
    plt.title("Baseline vs PINN Comparison")
    plt.legend()
    plt.grid()

    plt.savefig("comparison_plot.png")
    plt.show()

    # Error plot
    plt.figure(figsize=(10, 5))

    plt.plot(x, error, color="red", label="Absolute Error")

    plt.xlabel("Position (x)")
    plt.ylabel("Absolute Error")
    plt.title("PINN Prediction Error")
    plt.legend()
    plt.grid()

    plt.savefig("error_plot.png")
    plt.show()


if __name__ == "__main__":
    compare_solutions()
