import torch
from model import PINN
from conditions import sample, ic_loss, bc_loss, all_losses

ALPHA = 0.1

def ic_fn(x, y, z):
    return torch.sin(torch.pi * x)

def exact(x, y, z, t):
    # exact solution: it must satisfy the PDE, the initial and the boundary conditions
    return torch.sin(torch.pi * x) * torch.exp(-ALPHA * torch.pi**2 * t)

def test_exact_solution_has_zero_losses():
    for loss in all_losses(exact, ALPHA, ic_fn, n=200):
        assert loss.item() < 1e-6

def test_wrong_solution_is_penalized():
    x, y, z, t = sample(200)
    wrong = lambda x, y, z, t: torch.ones_like(x)  # constant 1 breaks IC and BC
    assert ic_loss(wrong, x, y, z, ic_fn).item() > 0.1
    assert bc_loss(wrong, y, z, t).item() > 0.1

def test_losses_are_trainable():
    model = PINN([0, 0, 0, 0], [1, 1, 1, 1])
    total = sum(all_losses(model, ALPHA, ic_fn, n=200))
    total.backward()
    assert any(p.grad is not None for p in model.parameters())

if __name__ == "__main__":
    test_exact_solution_has_zero_losses()
    test_wrong_solution_is_penalized()
    test_losses_are_trainable()
    print("All condition loss tests passed")
