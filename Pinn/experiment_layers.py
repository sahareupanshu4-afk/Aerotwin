import time
import torch
from model import PINN

torch.manual_seed(0)
ALPHA = 0.1
LB, UB = [0, 0, 0, 0], [1, 1, 1, 1]

def exact(x, t):
    # analytical solution of the 1D heat equation for f(x) = sin(pi x)
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)

def run(hidden, layers, steps=500):
    model = PINN(LB, UB, hidden, layers)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    x, t = torch.rand(1000, 1), torch.rand(1000, 1)
    z = torch.zeros_like(x)  # y and z fixed, since the 1D solution only uses x and t
    target = exact(x, t)
    start = time.time()
    for _ in range(steps):
        opt.zero_grad()
        loss = ((model(x, z, z, t) - target) ** 2).mean()
        loss.backward()
        opt.step()
    params = sum(p.numel() for p in model.parameters())
    return params, loss.item(), time.time() - start

if __name__ == "__main__":
    print("hidden layers params final_loss seconds")
    for h, l in [(16, 2), (32, 3), (64, 4), (128, 4)]:
        p, loss, sec = run(h, l)
        print(f"{h:6d} {l:6d} {p:6d} {loss:.2e} {sec:6.1f}")