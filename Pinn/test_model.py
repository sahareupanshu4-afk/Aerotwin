import torch
from model import PINN

LB, UB = [0, 0, 0, 0], [1, 1, 1, 10]

def make_inputs(n=5):
    return [(torch.rand(n, 1) * s).requires_grad_() for s in UB]

def test_output_shape():
    T = PINN(LB, UB)(*make_inputs(5))
    assert T.shape == (5, 1)

def test_output_is_finite():
    T = PINN(LB, UB)(*make_inputs(20))
    assert torch.isfinite(T).all()

def test_derivatives_work():
    x, y, z, t = make_inputs(5)
    T = PINN(LB, UB)(x, y, z, t)
    T_t = torch.autograd.grad(T.sum(), t, create_graph=True)[0]
    T_x = torch.autograd.grad(T.sum(), x, create_graph=True)[0]
    T_xx = torch.autograd.grad(T_x.sum(), x)[0]
    assert T_t.shape == T_xx.shape == (5, 1)

if __name__ == "__main__":
    test_output_shape()
    test_output_is_finite()
    test_derivatives_work()
    print("All tests passed")