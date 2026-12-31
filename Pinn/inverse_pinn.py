
import numpy as np
import pandas as pd
import torch
import torch.nn as nn

from pathlib import Path

# Reproducibility
torch.manual_seed(42)
np.random.seed(42)

# Load actual sensor data
csv_path = Path(__file__).parent / "sensor_data.csv"
df = pd.read_csv(csv_path)

x_data = torch.tensor(df["x"].values, dtype=torch.float32).reshape(-1, 1)
t_data = torch.tensor(df["t"].values, dtype=torch.float32).reshape(-1, 1)
T_data = torch.tensor(
    df["temperature"].values / 100.0,
    dtype=torch.float32
).reshape(-1, 1)

# PINN neural network: (x, t) -> normalized temperature
class InversePINN(nn.Module):
    def __init__(self):
        super().__init__()

        self.net = nn.Sequential(
            nn.Linear(2, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, 1)
        )

    def forward(self, x, t):
        return self.net(torch.cat([x, t], dim=1))


model = InversePINN()

# Learnable positive alpha
log_alpha = nn.Parameter(torch.tensor(np.log(0.5)))

optimizer = torch.optim.Adam(
    [
        {"params": model.parameters(), "lr": 0.001},
        {"params": [log_alpha], "lr": 0.001}
    ]
)

# Training
steps = 10000

for step in range(1, steps + 1):

    optimizer.zero_grad()

    # Sensor data loss
    prediction = model(x_data, t_data)
    data_loss = torch.mean((prediction - T_data) ** 2)

    # Physics collocation points
    x = torch.rand(512, 1, requires_grad=True)
    t = torch.rand(512, 1, requires_grad=True)

    T = model(x, t)

    T_t = torch.autograd.grad(
        T.sum(), t, create_graph=True
    )[0]

    T_x = torch.autograd.grad(
        T.sum(), x, create_graph=True
    )[0]

    T_xx = torch.autograd.grad(
        T_x.sum(), x, create_graph=True
    )[0]

    alpha = torch.exp(log_alpha)

    # 1D heat equation residual
    residual = T_t - alpha * T_xx
    physics_loss = torch.mean(residual ** 2)

    # Initial condition
    x_initial = torch.rand(256, 1)
    t_initial = torch.zeros_like(x_initial)

    initial_prediction = model(x_initial, t_initial)
    initial_target = torch.sin(torch.pi * x_initial)

    initial_loss = torch.mean(
        (initial_prediction - initial_target) ** 2
    )

    # Boundary conditions
    t_boundary = torch.rand(256, 1)

    left = model(torch.zeros_like(t_boundary), t_boundary)
    right = model(torch.ones_like(t_boundary), t_boundary)

    boundary_loss = torch.mean(left ** 2) + torch.mean(right ** 2)

    # Combined loss
    loss = (
        data_loss
        + physics_loss
        + initial_loss
        + boundary_loss
    )

    loss.backward()
    optimizer.step()

    if step % 1000 == 0:
        print(
            f"Step {step}: "
            f"Loss={loss.item():.6f}, "
            f"Alpha={torch.exp(log_alpha).item():.6f}"
        )

# Final estimation
estimated_alpha = torch.exp(log_alpha).item()

# Evaluate training-data prediction
with torch.no_grad():
    predicted = model(x_data, t_data).numpy().flatten() * 100

actual = T_data.numpy().flatten() * 100

mae = np.mean(np.abs(actual - predicted))
rmse = np.sqrt(np.mean((actual - predicted) ** 2))

# Known synthetic benchmark
true_alpha = 1.0
percentage_error = abs(estimated_alpha - true_alpha) / true_alpha * 100

print("\nINVERSE PINN RESULTS")
print("--------------------")
print("True alpha:", true_alpha)
print("Estimated alpha:", estimated_alpha)
print("Percentage error:", percentage_error)
print("MAE:", mae)
print("RMSE:", rmse)

# Save trained model and results
output_dir = Path(__file__).parent

torch.save(
    {
        "model_state_dict": model.state_dict(),
        "estimated_alpha": estimated_alpha
    },
    output_dir / "inverse_pinn.pt"
)

with open(output_dir / "inverse_pinn_results.txt", "w") as f:
    f.write(f"True alpha: {true_alpha}\n")
    f.write(f"Estimated alpha: {estimated_alpha:.8f}\n")
    f.write(f"Percentage error: {percentage_error:.6f}%\n")
    f.write(f"MAE: {mae:.6f}\n")
    f.write(f"RMSE: {rmse:.6f}\n")

print("\nSaved inverse_pinn.pt")
print("Saved inverse_pinn_results.txt")
