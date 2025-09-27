import os

# Root project folder
root_folder = "EngineeringSimulator"

# Define the folder structure with all core topics
structure = {
    "mechanical": [
        "general",
        "thermodynamics",
        "fluid_mechanics",
        "strength_of_materials",
        "machine_design",
        "manufacturing"
    ],

    "electrical": [
        "power_system",
        "power_electronic",
        "electrical_machine"
    ],

    "electronics": [
        "control_system",
        "signal_system",
        "digital_electronics",
        "analog_electronics",
        "measurements",
        "electromagnetics"
    ],

    "mathematics": [
        "probability",
        "calculus",
        "vector_calculus",
        "differential_equations",
        "linear_algebra",
        "statistics"
    ],

    "computer_science": [
        "dbms",
        "computer_networks",
        "machine_learning",
        "algorithms",
        "operating_systems",
        "software_engineering"
    ],

    "civil": [
        "structures",
        "fluid_mechanics",
        "soil_mechanics",
        "construction_management",
        "transportation",
        "environmental"
    ]
}

# Standard subfolders for each topic
subfolders = ["html", "css", "js", "images", "data"]

def create_folders(base_path, structure_dict):
    """
    Recursively create folders based on the structure dictionary
    """
    for key, topics in structure_dict.items():
        for topic in topics:
            topic_path = os.path.join(base_path, key, topic)
            for sf in subfolders:
                os.makedirs(os.path.join(topic_path, sf), exist_ok=True)

if __name__ == "__main__":
    os.makedirs(root_folder, exist_ok=True)
    create_folders(root_folder, structure)
    print(f"Complete folder structure created successfully under '{root_folder}'!")
