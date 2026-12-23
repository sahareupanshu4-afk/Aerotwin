
import numpy as np


def generate_collocation_points(n_points=1000):
    """
    Generate random collocation points inside the blade bounds.

    x: 0 to 1
    y: 0 to 0.2
    z: 0 to 2
    t: 0 to 1
    """

    x = np.random.uniform(0, 1, n_points)
    y = np.random.uniform(0, 0.2, n_points)
    z = np.random.uniform(0, 2, n_points)
    t = np.random.uniform(0, 1, n_points)

    points = np.column_stack((x, y, z, t))

    return points


if __name__ == "__main__":
    points = generate_collocation_points()

    print("Collocation points generated successfully!")
    print("Number of points:", len(points))
    print("First 5 points:")
    print(points[:5])
    print("Shape:", points.shape)
