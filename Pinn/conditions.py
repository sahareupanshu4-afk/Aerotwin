"""Initial and boundary condition losses for AeroTwin.

Test problem (same as our baseline solver):
  initial condition:  T(x, y, z, 0) = sin(pi * x)
  boundary condition: T = 0 on the faces x = 0 and x = 1
The real turbine blade conditions will replace these later.
"""
import torch
from physics_loss import pde_loss


def sample(n, t_max=1.0, device="cpu"):
    """n random points (x, y, z, t) inside the unit cube, for t in [0, t_max]."""
    r = lambda: torch.rand(n, 1, device=device)
    return r(), r(), r(), r() * t_max


def ic_loss(model, x, y, z, ic_fn):
    """Initial condition: at t = 0 the temperature must equal ic_fn(x, y, z)."""
    t0 = torch.zeros_like(x)
    return (model(x, y, z, t0) - ic_fn(x, y, z)).pow(2).mean()


def bc_loss(model, y, z, t, value=0.0, x_faces=(0.0, 1.0)):
    """Boundary condition: T = value on the faces x = x_faces, at all times."""
    loss = 0.0
    for xf in x_faces:
        x = torch.full_like(y, xf)
        loss = loss + (model(x, y, z, t) - value).pow(2).mean()
    return loss / len(x_faces)


def all_losses(model, alpha, ic_fn, n=1000, t_max=1.0):
    """Returns (pde_loss, ic_loss, bc_loss) on n fresh random points (on the model's device)."""
    params = list(model.parameters()) if hasattr(model, "parameters") else []
    x, y, z, t = sample(n, t_max, params[0].device if params else "cpu")
    return (
        pde_loss(model, x, y, z, t, alpha),
        ic_loss(model, x, y, z, ic_fn),
        bc_loss(model, y, z, t),
    )
