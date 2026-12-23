
import trimesh
import numpy as np


def create_blade_mesh():
    # Create a simple blade-like shape
    vertices = np.array([
        [0, 0, 0],
        [1, 0, 0],
        [1, 0.2, 0],
        [0, 0.2, 0],
        [0.2, 0, 2],
        [0.8, 0, 2],
        [0.8, 0.15, 2],
        [0.2, 0.15, 2]
    ])

    faces = np.array([
        [0, 1, 2], [0, 2, 3],
        [4, 5, 6], [4, 6, 7],
        [0, 1, 5], [0, 5, 4],
        [1, 2, 6], [1, 6, 5],
        [2, 3, 7], [2, 7, 6],
        [3, 0, 4], [3, 4, 7]
    ])

    mesh = trimesh.Trimesh(vertices=vertices, faces=faces)

    return mesh


if __name__ == "__main__":
    blade = create_blade_mesh()
    blade.export("data/blade_mesh.stl")
    print("Blade mesh created successfully!")
