import torch
import torch.nn as nn

class PINN(nn.Module):
    def __init__(self, hidden=64, layers=4):
        super().__init__()
        dims = [4] + [hidden] * layers
        blocks = []
        for i in range(layers):
            blocks += [nn.Linear(dims[i], dims[i + 1]), nn.Tanh()]
        self.net = nn.Sequential(*blocks, nn.Linear(hidden, 1))

    def forward(self, x, y, z, t):
        return self.net(torch.cat([x, y, z, t], dim=1))

if __name__ == "__main__":
    model = PINN()
    x, y, z, t = (torch.rand(5, 1, requires_grad=True) for _ in range(4))
    T = model(x, y, z, t)
    T_t = torch.autograd.grad(T.sum(), t, create_graph=True)[0]
    T_x = torch.autograd.grad(T.sum(), x, create_graph=True)[0]
    T_xx = torch.autograd.grad(T_x.sum(), x)[0]
    print(T.shape, T_t.shape, T_xx.shape)