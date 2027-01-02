# AeroTwin: Physics-Informed Digital Twin for Turbine Blade Thermal Analysis

> Infotact Solutions Internship | Data Science & ML Engineering (Batch-24) | Project 1

AeroTwin uses a **Physics-Informed Neural Network (PINN)** to predict how heat spreads across a turbine blade. Instead of relying only on large sensor datasets, the model is penalized during training whenever its predictions violate the heat equation, so results stay physically consistent even where no training data exists. Predictions are served by a FastAPI backend with SQLite persistence and visualized on an interactive 3D React + Three.js dashboard.

## Team

| Member | Role | GitHub Branch | Notes Folder |
|---|---|---|---|
| Upanshu | Team Lead + PINN Core | `upanshu` | `Docs/upanshu docs/` |
| Ganeswara | Inverse Problem + Validation | `ganeswara` | `Docs/ganeswara/` |
| Kaveri | Data + Backend | `kaveri` | `Docs/kaveri docs/` |
| Safura | Frontend + Visualization | `safura` | `Docs/safura docs/` |

## Project Overview

- **Problem:** Standard neural networks need massive labeled datasets and can violate physical laws. Traditional CFD simulations are accurate but slow and expensive.
- **Solution:** A PINN predicting temperature $T(x, y, z, t)$ by minimizing **PDE physics loss + initial condition loss + boundary condition loss**.
- **Inverse problem (Week 3):** Thermal diffusivity $\alpha$ is treated as a learnable parameter ($\alpha = e^{\log \alpha} > 0$) and recovered from noisy sensor readings.
- **Full-stack output:** FastAPI + SQLAlchemy/SQLite backend serving real-time predictions and logging runs/inverse results, paired with a React + Three.js 3D blade heatmap and time slider.

The 3D heat equation solved:

```
dT/dt = alpha * (d2T/dx2 + d2T/dy2 + d2T/dz2)
```

- **Forward test problem:** Unit cube `[0, 1]^3`, `t` in `[0, 1]`, `alpha = 0.1`, initial condition `T(x, y, z, 0) = sin(pi * x)`, boundary condition `T = 0` at `x = 0` and `x = 1`.
  - Analytical solution: `T(x, y, z, t) = sin(pi * x) * exp(-alpha * pi^2 * t)`
- **Inverse test data (`data/sensor_data.csv`):** 1,000 sensor readings generated with true `alpha = 1.0`, peak temperature `100`, and Gaussian noise `0.5` (scaled by `T_SCALE = 100.0` during training).

## Repository Structure

```
Aerotwin/
├── Pinn/            # PINN model, autograd physics loss, training, inverse, benchmarks, pinn.pt
├── Backend/         # FastAPI app (api.py), SQLAlchemy/SQLite database code, API tests
├── Frontend/        # React + Vite + Three.js 3D dashboard
├── data/            # blade mesh (STL/JSON), collocation points, sensor data generator & CSV
├── tests/           # finite-difference solver tests
├── Docs/            # work distribution document and per-member weekly notes
├── requirements.txt
└── README.md
```

### Key Files in `Pinn/`

| File | Purpose |
|---|---|
| `model.py` | Fully connected PINN with input normalization to `[-1, 1]` and `Tanh` activations |
| `physics_loss.py` | 3D heat equation residual using PyTorch `autograd` |
| `conditions.py` | Random collocation sampling, initial and boundary condition losses |
| `train.py` | Forward PINN training loop (Adam, optional GPU + L-BFGS refinement) |
| `inverse.py` | Inverse discovery of thermal diffusivity `alpha` from noisy sensor data |
| `gpu_benchmark.py` | CPU vs GPU scaling benchmark (`1,000`, `10,000`, `100,000` points/step) |
| `audit.py` | Physics audit inside (`t <= 1`) and outside (`t > 1`) the training range |
| `baseline.py`, `finite_difference.py` | Analytical and finite-difference baseline solvers |
| `compare_pinn_baseline.py`, `error_map.py`, `metrics.py` | Error metrics and PINN vs analytical comparison plots |
| `residual_check.py` | PDE residual evaluation on a 51×51 grid |
| `pinn.pt` | Trained CPU-portable model weights (loaded by `Backend/api.py`) |
| `inverse_result.json` | Latest saved inverse problem output |

## Setup

Prerequisites: Python 3.11 or 3.12, Node.js 18+, Git.

```bash
# 1. Python environment (from the project root)
python -m venv .venv
# Windows: .venv\Scripts\activate
# Mac/Linux: source .venv/bin/activate
pip install torch
pip install -r requirements.txt

# 2. Frontend dependencies
cd Frontend
npm install
```

## How to Run

### PINN (from project root, `.venv` active)

```bash
python Pinn/train.py                 # 5,000 Adam steps (auto-uses CUDA if available)
python Pinn/train.py 5000 lbfgs      # Adam followed by L-BFGS refinement (kept only if better)
python Pinn/train.py 500             # quick test run (saves Pinn/pinn_test.pt)
python Pinn/inverse.py 5000 data/sensor_data.csv 1.0   # inverse discovery (w_data = 10 by default)
python Pinn/gpu_benchmark.py         # CPU/GPU step-time benchmark -> Pinn/gpu_benchmark.csv
python Pinn/audit.py                 # physics audit -> Pinn/audit.png
python -m Pinn.compare_pinn_baseline # PINN vs analytical plot & metrics
```

### Data

```bash
python data/generate_sensor_data.py  # writes data/sensor_data.csv
python data/mesh.py                  # generates blade mesh
python data/mesh_to_json.py          # exports mesh JSON for the frontend
```

### Backend API

Run from the project root (or from inside `Backend/`):

```bash
python -m uvicorn api:app --reload --app-dir Backend
```

Local docs: http://127.0.0.1:8000/docs  
Hosted API: https://aerotwin-km9h.onrender.com

| Endpoint | Purpose |
|---|---|
| `GET /health` | Check API health |
| `POST /predict` | Predict temperatures for a batch of `[x, y, z, t]` points in `[0, 1]` |
| `POST /runs` | Save a training run (parameters + losses) to SQLite |
| `GET /runs` | List all saved training runs |
| `POST /inverse-results` | Save inferred `alpha` and inverse training loss to SQLite |

### Frontend (second terminal)

```bash
cd Frontend
npm run dev
```

Open http://localhost:5173. By default, the frontend calls the hosted Render API (60 s timeout for cold start). To point at your local backend, create `Frontend/.env.local`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

### Tests

```bash
python Pinn/test_model.py
python Pinn/test_physics_loss.py
python Pinn/test_conditions.py
pytest tests/test_solver.py
cd Backend && python -m pytest
```

### Loading the Trained Model Directly

```python
import torch
from Pinn.model import PINN

model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4)
model.load_state_dict(torch.load("Pinn/pinn.pt", map_location="cpu", weights_only=True))
model.eval()
```

Inputs are tensors `x, y, z, t` each of shape `(N, 1)` inside `[0, 1]`.

## Progress Tracker

| Week | Focus | Status |
|---|---|---|
| Week 1 | Heat equation, PyTorch MLP, FD/analytical baseline, FastAPI + DB schema, 3D blade scene | ✅ Done |
| Week 2 | Autograd physics loss, IC/BC losses, training, physics audit, real `/predict`, 3D heatmap | ✅ Done |
| Week 3 | Inverse problem (recover `alpha` from sensor data), `POST /inverse-results`, GPU support, time slider | ✅ Done |
| Week 4 | L-BFGS refinement, CPU vs GPU & FD vs PINN benchmarks, Docker/deployment, analytic charts, final polish | 🟡 In progress |

## Results

All forward metrics are for the **test problem** (`alpha = 0.1`, unit cube, `t` in `[0, 1]`).

### Layer-Size Experiment (fit to exact solution, 500 steps)

| Hidden | Layers | Parameters | Final Loss |
|---|---|---|---|
| 16 | 2 | 369 | 2.01e-03 |
| 32 | 3 | 2,305 | 8.28e-04 |
| **64** | **4** | **12,865** | **4.59e-05** |
| 128 | 4 | 50,305 | 9.86e-05 |

### Forward PINN Training (64 × 4, 5,000 Adam steps, `lr = 1e-3`)

| Step | Total | Physics | Initial | Boundary |
|---|---|---|---|---|
| 1 | 7.41e-01 | 1.33e-03 | 7.11e-01 | 2.92e-02 |
| 5000 | 2.07e-05 | 1.27e-05 | 3.67e-06 | 4.31e-06 |

- **CPU run (laptop):** 72 s, relative L2 error **`4.97e-03` (~0.5%)**
- **GPU run (Colab Tesla T4):** 104 s, relative L2 error **`2.63e-03`**, final loss `1.46e-05` *(slower at `n = 1,000` points/step due to GPU kernel-launch overhead on a small network)*
- **L-BFGS refinement (CPU):** `137 s` total (`122 s` Adam + `15 s` L-BFGS), fixed-point loss `4.31e-06`, relative L2 error **`1.27e-03` (0.13%)** — **3.9× better** than Adam alone (`4.97e-03`) on the same 5,000 unseen validation points.

### Validation & Physics Audit

- **PINN vs analytical solution** (`100 × 100` grid, `y = z = 0.5`, after L-BFGS): MAE **`0.00032`**, RMSE **`0.00036`**, Max Error **`0.00184`** *(down from MAE `0.00210`, RMSE `0.00217`, Max `0.00454` with Adam alone)*
- **Residual grid check** (`51 × 51`, autograd): Mean `|residual|` **`0.00267`**, RMS **`0.00339`**, Max **`0.01481`**
- **Extrapolation audit** (trained on `t <= 1`, tested up to `t = 1.5`, after L-BFGS):

| Region | Mean `|residual|` | Mean `|error|` |
|---|---|---|
| Inside training range (`t <= 1`) | 1.47e-03 | 3.20e-04 |
| Outside training range (`t > 1`) | 1.38e-02 | 2.29e-03 |

### Inverse Problem (true `alpha = 1.0`, noisy sensor data)

| Run | Data Weight | Estimated `alpha` | Relative Error |
|---|---|---|---|
| Saved `inverse_result.json` (15,000 steps) | — | 0.9622 | 3.8% |
| Colab GPU (`Docs/upanshu docs/gpu.md`) | 10 | **0.9899** | **1.0%** |

### Scaling Benchmark (`Pinn/gpu_benchmark.csv`, Google Colab — 50 steps/setting)

Measured on the **same machine** (Google Colab CPU vs Tesla T4 GPU, `64 × 4` network):

| Points / Step | Colab CPU (ms/step) | Tesla T4 GPU (ms/step) | Speed-up |
|---|---|---|---|
| 1,000 | 58.1 | 22.4 | **2.6×** |
| 10,000 | 468.8 | 23.0 | **20.4×** |
| 100,000 | 4,850.7 | 161.9 | **30.0×** |

At `1,000` points/step the GPU is limited by kernel-launch overhead (and barely slows down at `10,000` points). At larger collocation batches, GPU acceleration dominates — **30.0× faster** than Colab CPU at `100,000` points/step.

### Known Limitations

- Forward model solves the smooth `sin(pi * x)` test problem mapped onto a normalized blade mesh, not full 3D turbine boundary conditions or physical 10-second scaling.
- Core physics loss uses native PyTorch `autograd` rather than DeepXDE (kept in `requirements.txt` for reference/experiments).
- Baseline forward metrics come from a single seed (`seed = 0`).
- FD vs PINN inference benchmark is being finalized in Week 4.

## Git Workflow

- Each member commits **only on their own branch** with real work (**50+ changed characters** per valid commit).
- Changes reach `main` via **pull requests**, reviewed and merged by the Team Lead.
- After every merge, pull/merge `main` into your branch.
- Never commit `.venv`, `node_modules`, `__pycache__`, `.env` files, or `*.db` SQLite files.

## Tech Stack

Python, PyTorch, NumPy, SciPy, Pandas, Matplotlib, Trimesh, FastAPI, SQLAlchemy, SQLite, React, Vite, Three.js (`@react-three/fiber`, `@react-three/drei`), Plotly, pytest, Ruff, GitHub

## Acknowledgements

Project assigned by **Infotact Solutions** (Data Science & ML Internship Program, Batch-24).
