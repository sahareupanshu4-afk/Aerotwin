
true_alpha = 1.0

# Day 2 classical curve-fit result
classical_alpha = 1.000737

# Classical inverse fit on sensor data
sensor_fit_alpha = 0.9973026815878582

# Actual inverse PINN result
pinn_alpha = 0.9729653147023796

def calculate_error(alpha):
    absolute_error = abs(alpha - true_alpha)
    percentage_error = (absolute_error / true_alpha) * 100
    return absolute_error, percentage_error

print("ALPHA COMPARISON")
print("----------------")

for name, alpha in [
    ("Classical Curve Fit", classical_alpha),
    ("Sensor Inverse Curve Fit", sensor_fit_alpha),
    ("Inverse PINN", pinn_alpha)
]:
    error, percentage = calculate_error(alpha)

    print(f"\n{name}")
    print("Estimated Alpha:", alpha)
    print("Absolute Error:", error)
    print("Percentage Error:", percentage)

