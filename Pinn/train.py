"""Train the PINN on the test problem and check it against the exact solution.

Test problem: start T = sin(pi x), T = 0 on x = 0 and x = 1, heat equation inside.
Usage:  python Pinn/train.py                (5000 Adam steps)
        python Pinn/train.py 500            (quick test run -> saves Pinn/pinn_test.pt)
        python Pinn/train.py 5000 lbfgs     (Adam, then L-BFGS refinement; kept only if it helps)
"""
import copy
import sys
import time
from pathlib import Path

import matplotlib.pyplot as plt
import torch

from conditions import all_losses, bc_loss, ic_loss, sample
from model import PINN
from physics_loss import pde_loss

ALPHA = 0.1
LB, UB = [0, 0, 0, 0], [1, 1, 1, 1]  # unit cube, time from 0 to 1
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"  # use the GPU when there is one


def ic_fn(x, y, z):
    return torch.sin(torch.pi * x)


def exact(x, y, z, t):
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)


def relative_error(model, points=None, n=5000):
    """Relative L2 error against the exact solution on fresh random points."""
    if points is None:
        points = [torch.rand(n, 1, device=DEVICE) for _ in range(4)]
    x, y, z, t = points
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


def refine_lbfgs(model, n=5000, iters=200, weights=(1.0, 1.0, 1.0)):
    """Polish a trained model with L-BFGS. It needs the SAME loss at every call,
    so it uses one fixed set of n points (Adam used new random points every step)."""
    x, y, z, t = sample(n, device=DEVICE)
    opt = torch.optim.LBFGS(model.parameters(), lr=1.0, max_iter=iters, history_size=50,
                            line_search_fn="strong_wolfe")
    last_loss = {"value": None}

    def closure():
        opt.zero_grad()
        loss = (weights[0] * pde_loss(model, x, y, z, t, ALPHA)
                + weights[1] * ic_loss(model, x, y, z, ic_fn)
                + weights[2] * bc_loss(model, y, z, t))
        loss.backward()
        last_loss["value"] = loss.item()
        return loss

    opt.step(closure)
    return last_loss["value"]


if __name__ == "__main__":
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    use_lbfgs = len(sys.argv) > 2 and sys.argv[2].lower() == "lbfgs"
    print(f"Using device: {DEVICE}")
    start = time.time()
    model, history = train(steps)
    print(f"Training time: {time.time() - start:.0f} s")

    # use the exact same validation points for Adam and L-BFGS (fair comparison)
    eval_pts = [torch.rand(5000, 1, device=DEVICE) for _ in range(4)]
    error = relative_error(model, eval_pts)
    print(f"Relative error vs exact solution (Adam): {error:.2e}")

    if use_lbfgs:
        adam_weights = copy.deepcopy(model.state_dict())
        start = time.time()
        final_loss = refine_lbfgs(model)
        new_error = relative_error(model, eval_pts)
        print(f"L-BFGS time: {time.time() - start:.0f} s | loss on its fixed points: {final_loss:.2e}")
        print(f"Relative error after L-BFGS: {new_error:.2e}")
        if new_error < error:
            print("L-BFGS improved the model, keeping it.")
        else:
            model.load_state_dict(adam_weights)  # never keep a worse model
            print("L-BFGS did not improve the error on fresh points, keeping the Adam model.")

    here = Path(__file__).parent
    # protect Pinn/pinn.pt during quick test runs (< 5000 steps)
    out_weights = here / ("pinn.pt" if steps >= 5000 else "pinn_test.pt")
    # save the weights from the CPU, so the model loads on any computer
    torch.save({k: v.cpu() for k, v in model.state_dict().items()}, out_weights)

    h = torch.tensor(history)
    for i, name in enumerate(["total", "physics", "initial", "boundary"]):
        plt.semilogy(h[:, i], label=name)
    plt.xlabel("step")
    plt.ylabel("loss")
    plt.legend()
    plt.savefig(here / "loss_curve.png", dpi=120)
    plt.close()
    print(f"Saved Pinn/{out_weights.name} and Pinn/loss_curve.png")