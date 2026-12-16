
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import numpy as np

from Pinn.finite_difference import finite_difference
from Pinn.baseline import analytical_solution


def test_solver_matches_analytical_solution():
    # Solver parameters
    alpha = 0.01
    length = 1.0
    total_time = 0.1
    nx = 21
    nt = 1000

    # Get numerical solution
    x, numerical = finite_difference(
        alpha=alpha,
        length=length,
        total_time=total_time,
        nx=nx,
        nt=nt
    )

    # Get analytical solution at final time
    exact = analytical_solution(x, total_time, alpha=alpha)

    # Compare both solutions
    assert np.allclose(numerical, exact, atol=1e-4), (
        "Finite difference solution does not match "
        "analytical solution"
    )


def test_solver_output_shape():
    x, numerical = finite_difference()

    assert numerical.shape == x.shape


def test_solver_boundary_conditions():
    x, numerical = finite_difference()

    assert np.isclose(numerical[0], 0.0)
    assert np.isclose(numerical[-1], 0.0)


def test_solver_no_nan_values():
    x, numerical = finite_difference()

    assert np.all(np.isfinite(numerical))
