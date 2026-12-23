"""Physics loss for AeroTwin: residual of the 3D heat equation.

Heat equation:  dT/dt = alpha * (d2T/dx2 + d2T/dy2 + d2T/dz2)
Residual:       r = dT/dt - alpha * (T_xx + T_yy + T_zz)   (0 if physics holds)
"""
import torch


def grad(f, x):
    """Derivative of f with respect to x (zeros if f does not depend on x)."""
    if not f.requires_grad:
        return torch.zeros_like(x)
    g = torch.autograd.grad(f, x, torch.ones_like(f), create_graph=True, allow_unused=True)[0]
    return torch.zeros_like(x) if g is None else g


def pde_residual(model, x, y, z, t, alpha):
    """Heat equation residual at the given points. Inputs have shape (N, 1)."""
    x, y, z, t = [v.clone().requires_grad_() for v in (x, y, z, t)]
    T = model(x, y, z, t)
    T_t = grad(T, t)
    T_xx = grad(grad(T, x), x)
    T_yy = grad(grad(T, y), y)
    T_zz = grad(grad(T, z), z)
    return T_t - alpha * (T_xx + T_yy + T_zz)


def pde_loss(model, x, y, z, t, alpha):
    """Mean squared residual: the physics part of the total loss."""
    return pde_residual(model, x, y, z, t, alpha).pow(2).mean()
