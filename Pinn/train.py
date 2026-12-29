"""Train the PINN on the test problem and check it against the exact solution.

Test problem: start T = sin(pi x), T = 0 on x = 0 and x = 1, heat equation inside.
Usage:  python Pinn/train.py          (5000 steps)
        python Pinn/train.py 500      (quick test run)
"""
import sys
import time
from pathlib import Path

import matplotlib.pyplot as plt
import torch

from conditions import all_losses
from model import PINN

ALPHA = 0.1
LB, UB = [0, 0, 0, 0], [1, 1, 1, 1]  # unit cube, time from 0 to 1
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"  # use the GPU when there is one


def ic_fn(x, y, z):
    return torch.sin(torch.pi * x)


def exact(x, y, z, t):
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)


def relative_error(model, n=5000):
    """Relative L2 error against the exact solution on fresh random points."""
    x, y, z, t = [torch.rand(n, 1, device=DEVICE) for _ in range(4)]
    with torch.no_grad():
        true = exact(x, y, z, t)
        return ((model(x, y, z, t) - true).norm() / true.norm()).item()


def train(steps=5000, lr=1e-3, weights=(1.0, 1.0, 1.0), n=1000, seed=0):
    torch.manual_seed(seed)
    model = PINN(LB, UB, hidden=64, layers=4).to(DEVICE)  # best size from our experiment
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    history = []
    for step in range(1, steps + 1):
        opt.zero_grad()
        l_pde, l_ic, l_bc = all_losses(model, ALPHA, ic_fn, n)
        loss = weights[0] * l_pde + weights[1] * l_ic + weights[2] * l_bc
        loss.backward()
        opt.step()
        history.append([loss.item(), l_pde.item(), l_ic.item(), l_bc.item()])
        if step % 500 == 0 or step == 1:
            print(f"step {step:5d} | total {loss.item():.2e} | pde {l_pde.item():.2e} "
                  f"| ic {l_ic.item():.2e} | bc {l_bc.item():.2e}")
    return model, history


if __name__ == "__main__":
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    print(f"Using device: {DEVICE}")
    start = time.time()
    model, history = train(steps)
    print(f"Training time: {time.time() - start:.0f} s")
    print(f"Relative error vs exact solution: {relative_error(model):.2e}")

    here = Path(__file__).parent
    # save the weights from the CPU, so pinn.pt loads on any computer
    torch.save({k: v.cpu() for k, v in model.state_dict().items()}, here / "pinn.pt")

    h = torch.tensor(history)
    for i, name in enumerate(["total", "physics", "initial", "boundary"]):
        plt.semilogy(h[:, i], label=name)
    plt.xlabel("step")
    plt.ylabel("loss")
    plt.legend()
    plt.savefig(here / "loss_curve.png", dpi=120)
    print("Saved Pinn/pinn.pt and Pinn/loss_curve.png")
