import torch
from model import PINN
from physics_loss import pde_residual, pde_loss

ALPHA = 0.1

def exact(x, y, z, t):
    # exact solution of the heat equation: it must give a residual of ~0
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)

def points(n=50):
    return [torch.rand(n, 1) for _ in range(4)]

def test_exact_solution_has_zero_residual():
    r = pde_residual(exact, *points(), ALPHA)
    assert r.abs().max() < 1e-4

def test_untrained_pinn_has_nonzero_loss():
    model = PINN([0, 0, 0, 0], [1, 1, 1, 1])
    loss = pde_loss(model, *points(), ALPHA)
    assert loss.item() > 0 and torch.isfinite(loss)

def test_loss_is_trainable():
    model = PINN([0, 0, 0, 0], [1, 1, 1, 1])
    pde_loss(model, *points(), ALPHA).backward()
    assert any(p.grad is not None for p in model.parameters())

if __name__ == "__main__":
    test_exact_solution_has_zero_residual()
    test_untrained_pinn_has_nonzero_loss()
    test_loss_is_trainable()
    print("All physics loss tests passed")
