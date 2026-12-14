"""PINN model for AeroTwin: predicts temperature T(x, y, z, t)."""
import torch
import torch.nn as nn


class PINN(nn.Module):
    """Fully connected network: (x, y, z, t) -> T.

    lb, ub: lower and upper bounds of the inputs, used for normalization.
    hidden: neurons per hidden layer. layers: number of hidden layers.
    """

    def __init__(self, lb, ub, hidden=64, layers=4):
        super().__init__()
        # Saved with the model but not trained
        self.register_buffer("lb", torch.tensor(lb, dtype=torch.float32))
        self.register_buffer("ub", torch.tensor(ub, dtype=torch.float32))

        dims = [4] + [hidden] * layers
        blocks = []
        for i in range(layers):
            # Tanh is smooth, so second derivatives exist (ReLU would give 0)
            blocks += [nn.Linear(dims[i], dims[i + 1]), nn.Tanh()]
        self.net = nn.Sequential(*blocks, nn.Linear(hidden, 1))

    def forward(self, x, y, z, t):
        """Each input has shape (N, 1). Returns temperature of shape (N, 1)."""
        inp = torch.cat([x, y, z, t], dim=1)
        # Scale every input to [-1, 1] so all inputs have a similar range
        inp = 2.0 * (inp - self.lb) / (self.ub - self.lb) - 1.0
        return self.net(inp)


if __name__ == "__main__":
    # Quick check: shapes of T and of the derivatives used in the heat equation
    lb, ub = [0, 0, 0, 0], [1, 1, 1, 10]  # example domain: 1x1x1 blade, 10 s
    model = PINN(lb, ub)
    x, y, z, t = ((torch.rand(5, 1) * s).requires_grad_() for s in ub)
    T = model(x, y, z, t)
    T_t = torch.autograd.grad(T.sum(), t, create_graph=True)[0]
    T_x = torch.autograd.grad(T.sum(), x, create_graph=True)[0]
    T_xx = torch.autograd.grad(T_x.sum(), x)[0]
    print(T.shape, T_t.shape, T_xx.shape)