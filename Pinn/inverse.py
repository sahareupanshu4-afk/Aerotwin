"""Inverse problem: learn the thermal diffusivity alpha from noisy sensor data.

The PINN does not know alpha. It starts from a wrong guess and learns it, together
with the network weights, from (1) the heat equation, (2) the initial and boundary
conditions and (3) Kaveri's sensor readings (columns: x, t, temperature).
Usage:  python Pinn/inverse.py [steps] [csv_path] [true_alpha] [data_weight]
  e.g.  python Pinn/inverse.py 500                      (quick test, data/sensor_data.csv)
        python Pinn/inverse.py 5000 data/sensor_data.csv 1.0
        python Pinn/inverse.py 5000 data/sensor_data.csv 1.0 1    (data weight 1 instead of 10)
The data loss weight is 10 by default: in our experiments it gave the most accurate alpha
for the noise level of data/sensor_data.csv (0.5), compared with weight 1.
"""
import json
import sys
from pathlib import Path

import pandas as pd
import torch

from conditions import all_losses
from model import PINN

LB, UB = [0, 0, 0, 0], [1, 1, 1, 1]
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"  # use the GPU when there is one
T_SCALE = 100.0  # the sensor file peaks near 100, so we divide by 100 to get values near 1
here = Path(__file__).parent


def ic_fn(x, y, z):
    return torch.sin(torch.pi * x)


def load_sensor_data(csv_path):
    """Sensor readings (x, y, z, t, T). The file has no y and z, because the test
    problem does not depend on them, so we give each reading random y and z."""
    df = pd.read_csv(csv_path, encoding="utf-8-sig")
    df.columns = [str(c).strip() for c in df.columns]  # ignore spaces around names
    found = list(df.columns)
    pick = lambda options: next((c for c in found if c in options), None)
    x_col = pick(("x", "X"))
    t_col = pick(("t", "time", "Time"))
    # temperature column: a name starting with "temp", a capital T, "value", or the only column left
    temp_col = next((c for c in found if c.lower().startswith("temp")), None) or pick(("T", "value", "Value"))
    others = [c for c in found if c not in (x_col, t_col)]
    if temp_col is None and len(others) == 1:
        temp_col = others[0]
    if None in (x_col, t_col, temp_col):
        sys.exit(f"Could not find the x, t and temperature columns in {csv_path}. Columns found: {found}")
    print(f"Using columns: x='{x_col}', t='{t_col}', temperature='{temp_col}' ({len(df)} rows)")
    col = lambda name: torch.tensor(df[name].values, dtype=torch.float32).reshape(-1, 1)
    g = torch.Generator().manual_seed(1)
    x, t, T = col(x_col), col(t_col), col(temp_col) / T_SCALE
    y, z = torch.rand(len(x), 1, generator=g), torch.rand(len(x), 1, generator=g)
    return x, y, z, t, T


def train(csv_path=None, steps=5000, alpha_guess=0.5, n=1000, w_data=1.0,
          data=None, seed=0, verbose=True):
    """Learn alpha. Sensor data comes from csv_path, or from `data` = (x, y, z, t, T)."""
    torch.manual_seed(seed)
    model = PINN(LB, UB, hidden=64, layers=4).to(DEVICE)
    # alpha = exp(log_alpha), so alpha always stays positive
    log_alpha = torch.nn.Parameter(torch.tensor(float(alpha_guess), device=DEVICE).log())
    opt = torch.optim.Adam([
        {"params": model.parameters(), "lr": 1e-3},
        {"params": [log_alpha], "lr": 1e-2},
    ])
    sx, sy, sz, st, sT = [v.to(DEVICE) for v in (data if data is not None else load_sensor_data(csv_path))]
    for step in range(1, steps + 1):
        opt.zero_grad()
        alpha = log_alpha.exp()
        l_pde, l_ic, l_bc = all_losses(model, alpha, ic_fn, n)
        l_data = (model(sx, sy, sz, st) - sT).pow(2).mean()  # match the sensors
        loss = l_pde + l_ic + l_bc + w_data * l_data
        loss.backward()
        opt.step()
        if verbose and (step % 500 == 0 or step == 1):
            print(f"step {step:5d} | alpha {alpha.item():.4f} | total {loss.item():.2e} "
                  f"| pde {l_pde.item():.2e} | data {l_data.item():.2e}")
    return model, log_alpha.exp().item(), loss.item()


if __name__ == "__main__":
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    csv_path = Path(sys.argv[2]) if len(sys.argv) > 2 else here.parent / "data" / "sensor_data.csv"
    true_alpha = float(sys.argv[3]) if len(sys.argv) > 3 else None
    w_data = float(sys.argv[4]) if len(sys.argv) > 4 else 10.0
    if not csv_path.exists():
        sys.exit(f"Sensor file not found: {csv_path}. Pass its path as the second argument.")

    print(f"Using device: {DEVICE}")
    model, alpha_est, final_loss = train(csv_path, steps, w_data=w_data)
    print(f"Estimated alpha: {alpha_est:.4f}")
    result = {"estimated_alpha": alpha_est, "final_loss": final_loss, "steps": steps,
              "data_weight": w_data}
    if true_alpha is not None:
        result["true_alpha"] = true_alpha
        result["relative_error"] = abs(alpha_est - true_alpha) / true_alpha
        print(f"True alpha: {true_alpha} | Relative error: {result['relative_error']:.1%}")

    (here / "inverse_result.json").write_text(json.dumps(result, indent=2))
    print("Saved Pinn/inverse_result.json")
