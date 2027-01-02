# Training the PINN

## What I did (Week 2 — Adam baseline)
I trained the PINN on the test problem: the heat equation with `alpha = 0.1`,
starting temperature `sin(pi * x)`, and temperature `0` at `x = 0` and `x = 1`.
The network has 64 neurons in each of 4 hidden layers (best size from the
layer experiment). Each step uses 1,000 new random points and the total loss
is physics loss + initial loss + boundary loss, all with weight 1. I used the
Adam optimizer with a learning rate of `1e-3` for 5,000 steps.

## Results (Adam baseline)
| Step | Total | Physics | Initial | Boundary |
|---|---|---|---|---|
| 1 | 7.41e-01 | 1.33e-03 | 7.11e-01 | 2.92e-02 |
| 1000 | 2.94e-04 | 2.04e-04 | 4.50e-05 | 4.51e-05 |
| 3000 | 2.89e-05 | 1.97e-05 | 4.50e-06 | 4.74e-06 |
| 5000 | 2.07e-05 | 1.27e-05 | 3.67e-06 | 4.31e-06 |

Relative error against the exact solution: **4.97e-03 (about 0.50%)**, measured
on 5,000 new random points.

## What I noticed (Week 2)
- At the start, the initial condition loss was the biggest, because the
  untrained network does not match the starting temperature.
- All three losses went down together, so I did not need to change the weights.
- The loss goes up and down a little, because every step uses new random points.

## Week 4: L-BFGS Refinement (CPU)
After 5,000 steps of Adam (`lr = 1e-3`, 1,000 fresh points/step), I refined the
model with L-BFGS (`max_iter = 200`, `history_size = 50`, `strong_wolfe` line
search) on a fixed set of 5,000 collocation points. Both stages were evaluated
on the **same** 5,000 unseen validation points (`eval_pts`), and L-BFGS weights
are kept only if they improve the relative error.

Command run:
```bash
python Pinn/train.py 5000 lbfgs
```

| Stage | Time | Loss | Relative L2 Error (same 5,000 pts) |
|---|---|---|---|
| Adam (5,000 steps) | 122 s | 2.07e-05 | 4.97e-03 (0.50%) |
| **Adam + L-BFGS (200 iters)** | **137 s (+15 s)** | **4.31e-06 (fixed pts)** | **1.27e-03 (0.13%)** |

### What I noticed (L-BFGS)
- L-BFGS cut the relative L2 error by **~3.9x** (74.4% reduction) in just
  **15 extra seconds** (~12% more training time).
- The Adam curve (`Pinn/loss_curve.png`) oscillates because each step uses fresh
  random collocation points with a constant learning rate (`1e-3`). L-BFGS uses
  curvature information on a fixed set of points to settle cleanly into the
  minimum.
- Note: `Pinn/loss_curve.png` plots the Adam steps only, not the L-BFGS
  iterations.
- Note: `4.31e-06` is measured on L-BFGS's fixed points, while `2.07e-05` is on
  Adam's fresh batch. The fair comparison is the relative L2 error on the shared
  5,000 unseen validation points (`4.97e-03` -> `1.27e-03`).

### Code fixes added to `Pinn/train.py`
- Quick test runs (`steps < 5000`) now save to `Pinn/pinn_test.pt` so they do
  not overwrite `Pinn/pinn.pt` (which `Backend/api.py` loads).
- Removed a duplicate `closure()` call after `opt.step(closure)`.
- Both Adam and L-BFGS now evaluate on the exact same 5,000 validation points.
- Added `plt.close()` after saving `Pinn/loss_curve.png`.

## Validation After L-BFGS

### PINN vs analytical solution (`python -m Pinn.compare_pinn_baseline`)
100 x 100 grid, slice `y = 0.5, z = 0.5`:

| Metric | Old Adam | New Adam + L-BFGS | Improvement |
|---|---|---|---|
| MAE | 0.00210 (0.00209962) | **0.00032 (0.00031817)** | ~6.6x better (-84.8%) |
| RMSE | 0.00217 (0.00216854) | **0.00036 (0.00036156)** | ~6.0x better (-83.3%) |
| Max Error | 0.00454 (0.00454487) | **0.00184 (0.00183746)** | ~2.5x better (-59.6%) |

Updated files: `Docs/ganeswara/comparison_plot.png`,
`Docs/ganeswara/comparison_metrics.txt`.

### Physics audit (`python Pinn/audit.py`)
Slice `y = z = 0.5`, trained on `t <= 1`, tested up to `t = 1.5`:

| Metric | Old Adam | New Adam + L-BFGS | Change |
|---|---|---|---|
| Mean `\|residual\|` inside (`t <= 1`) | 2.90e-03 | **1.47e-03** | ~2.0x better (-49%) |
| Mean `\|residual\|` outside (`t > 1`) | 1.24e-02 | 1.38e-02 | slightly higher (never trained there) |
| Mean `\|error\|` inside (`t <= 1`) | 2.10e-03 | **3.20e-04** | ~6.6x better (-85%) |
| Mean `\|error\|` outside (`t > 1`) | 4.32e-03 | **2.29e-03** | ~1.9x better (-47%) |

Updated plot: `Pinn/audit.png`.

### Key takeaway from the audit
L-BFGS tightened both accuracy and physics consistency strongly **inside** the
training range (`t <= 1`), while the PDE residual outside `t > 1` remained high.
This confirms why the training window must cover the full time range we deploy
for.

## Why native PyTorch autograd instead of DeepXDE
We kept `deepxde` in `requirements.txt` for reference, but wrote the PDE
residual directly with PyTorch `autograd` for full transparency, easier
debugging, and zero backend setup issues.

## Limits
- Single trained model and single random seed (`seed = 0`).
- The test problem is simple and smooth (`sin(pi * x)` on the unit cube); real
  3D turbine blade boundary conditions are not added yet.
- Extrapolation outside the training window (`t > 1`) is unreliable.

## Verification commands
```bash
python -m Pinn.compare_pinn_baseline
python Pinn/audit.py
cd Backend && python -m pytest
```