import trimesh
import json


def export_mesh_to_json():
    # Load the blade mesh
    mesh = trimesh.load("data/blade_mesh.stl")

    # Extract vertices and faces
    vertices = mesh.vertices.tolist()
    faces = mesh.faces.tolist()

    # Store the data in JSON format
    mesh_data = {
        "vertices": vertices,
        "faces": faces
    }

    # Export to JSON file
    with open("data/blade_mesh.json", "w") as file:
        json.dump(mesh_data, file, indent=4)

    print("Blade mesh exported to JSON successfully!")


if __name__ == "__main__":
    export_mesh_to_json()