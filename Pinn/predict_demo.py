import torch
from model import PINN

model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4)
model.load_state_dict(torch.load("Pinn/pinn.pt", weights_only=True))
model.eval()

x = torch.tensor([[0.5]])
y = torch.tensor([[0.5]])
z = torch.tensor([[0.5]])
t = torch.tensor([[0.0], [1.0]][0:1])  # t = 0
with torch.no_grad():
    print("Predicted T at (0.5, 0.5, 0.5, t=0):", model(x, y, z, t).item())
    print("Exact value:", 1.0)