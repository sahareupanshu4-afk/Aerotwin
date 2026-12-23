"""Physics audit: how well does the trained PINN follow the heat equation?

We check two things on a fresh grid of points (slice y = z = 0.5):
  1. residual of the heat equation  (0 means the physics is obeyed)
  2. error against the exact solution
The PINN was trained only for t in [0, 1], so the region t > 1 is data it never saw.
Usage:  python Pinn/audit.py
"""
from pathlib import Path

import matplotlib.pyplot as plt
import torch

from model import PINN
from physics_loss import pde_residual

ALPHA = 0.1
T_TRAIN_MAX = 1.0   # the PINN was trained for t from 0 to 1
T_AUDIT_MAX = 1.5   # we also test up to t = 1.5 (outside the training range)
here = Path(__file__).parent


def exact(x, t):
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)


if __name__ == "__main__":
    model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4)
    model.load_state_dict(torch.load(here / "pinn.pt", weights_only=True))
    model.eval()

    nx, nt = 60, 90
    xs, ts = torch.linspace(0, 1, nx), torch.linspace(0, T_AUDIT_MAX, nt)
    X, T = torch.meshgrid(xs, ts, indexing="ij")
    x, t = X.reshape(-1, 1), T.reshape(-1, 1)
    y = z = torch.full_like(x, 0.5)

    residual = pde_residual(model, x, y, z, t, ALPHA).detach().abs().reshape(nx, nt)
    with torch.no_grad():
        error = (model(x, y, z, t) - exact(x, t)).abs().reshape(nx, nt)

    inside = ts <= T_TRAIN_MAX
    print(f"Mean |residual|  inside training range (t <= 1): {residual[:, inside].mean():.2e}")
    print(f"Mean |residual|  outside (t > 1, never trained): {residual[:, ~inside].mean():.2e}")
    print(f"Mean |error|     inside training range (t <= 1): {error[:, inside].mean():.2e}")
    print(f"Mean |error|     outside (t > 1, never trained): {error[:, ~inside].mean():.2e}")

    fig, axes = plt.subplots(1, 2, figsize=(11, 4))
    for ax, data, title in zip(axes, (residual, error), ("|heat equation residual|", "|error vs exact|")):
        im = ax.imshow(data.numpy(), origin="lower", aspect="auto",
                       extent=[0, T_AUDIT_MAX, 0, 1])
        ax.axvline(T_TRAIN_MAX, color="white", linestyle="--")  # edge of training range
        ax.set_xlabel("time t")
        ax.set_ylabel("position x")
        ax.set_title(title)
        fig.colorbar(im, ax=ax)
    plt.tight_layout()
    plt.savefig(here / "audit.png", dpi=120)
    print("Saved Pinn/audit.png")