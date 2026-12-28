# AeroTwin: Physics-Informed Digital Twin for Turbine Blade Thermal Analysis

> Infotact Solutions Internship | Data Science & ML Engineering | Project 1

AeroTwin uses a **Physics-Informed Neural Network (PINN)** to predict how heat spreads across a turbine blade. Instead of relying only on large sensor datasets, the model is penalized during training whenever its predictions break the heat equation, so results stay physically realistic even where no data exists. Predictions are served by an API and shown on an interactive 3D dashboard.

## Team

| Member | Role | GitHub Branch |
|---|---|---|
| Upanshu | Team Lead + PINN Core | `upanshu` |
| Ganeswara | Inverse Problem + Validation | `ganeswara` |
| Kaveri | Data + Backend | `kaveri` |
| Safura | Frontend + Visualization | `safura` |

Each member keeps their notes in their own folder inside `Docs/`.

## Project Overview

- **Problem:** Standard neural networks need massive datasets and can violate physical laws. CFD simulations are accurate but slow and expensive.
- **Solution:** A PINN that learns temperature T(x, y, z, t) by minimizing **physics loss + initial condition loss + boundary condition loss**.
- **Inverse problem (Week 3):** the thermal diffusivity alpha is learned from sensor data.
- **Output:** A web dashboard that colors the blade by predicted temperature, with a time slider.

The heat equation we solve:

```
dT/dt = alpha * (d2T/dx2 + d2T/dy2 + d2T/dz2)
```

**Test problem used so far:** starting temperature `sin(pi * x)`, temperature 0 at `x = 0` and `x = 1`, inside the unit cube with `t` from 0 to 1. The forward PINN is trained with `alpha = 0.1`. The sensor data for the inverse problem (`data/sensor_data.csv`) was generated with `alpha = 1.0`, peak temperature 100 and noise of 0.5.

## Repository Structure

```
Aerotwin/
├── Pinn/          # model, physics loss, training, validation scripts, tests, pinn.pt
├── Backend/       # FastAPI app (api.py), SQLite database code, API tests
├── Frontend/      # React + Vite + Three.js dashboard
├── data/          # blade mesh, collocation points, sensor data
├── tests/         # finite-difference solver tests
├── Docs/          # work distribution document and notes of each member
├── requirements.txt
└── README.md
```

Main files in `Pinn/`:

| File | Purpose |
|---|---|
| `model.py` | PINN network with input normalization |
| `physics_loss.py` | heat equation residual (autograd) |
| `conditions.py` | initial and boundary condition losses |
| `train.py` | training loop |
| `audit.py` | physics audit (residual and error, inside and outside the training range) |
| `baseline.py`, `finite_difference.py` | analytical and finite-difference baseline solvers |
| `metrics.py`, `error_map.py` | error metrics and PINN vs baseline error map |
| `pinn.pt` | trained weights (used by the API) |

## Setup

Prerequisites: Python 3.11 or newer, Node.js 18 or newer, Git.

```bash
# from the project root
python -m venv .venv
# Windows: .venv\Scripts\activate
# Mac/Linux: source .venv/bin/activate
pip install torch
pip install -r requirements.txt

# frontend
cd Frontend
npm install
```

## How to Run

### PINN (from the project root, with the virtual environment active)

```bash
python Pinn/train.py            # train (add a number for a quick run, e.g. python Pinn/train.py 500)
python Pinn/audit.py            # physics audit, needs Pinn/pinn.pt
python Pinn/error_map.py        # PINN vs analytical error map and metrics
```

### Data

```bash
python data/generate_sensor_data.py   # writes data/sensor_data.csv
python data/mesh.py                   # blade mesh
python data/mesh_to_json.py           # mesh as JSON for the frontend
```

### Backend API (run it from inside the `Backend` folder)

```bash
cd Backend
uvicorn api:app --reload
```

Open http://127.0.0.1:8000/docs to try the endpoints:

| Endpoint | Purpose |
|---|---|
| `GET /health` | check that the API is running |
| `POST /predict` | temperatures for a list of points (x, y, z, t), each from 0 to 1 |
| `POST /runs` | save a training run |
| `GET /runs` | list saved runs |

### Frontend (second terminal)

```bash
cd Frontend
npm run dev
```

Open http://localhost:5173. By default the frontend calls the hosted API, which can be slow on the first request. To use your local API, create `Frontend/.env.local` containing:

```
VITE_API_URL=http://127.0.0.1:8000
```

### Tests

```bash
python Pinn/test_model.py
python Pinn/test_physics_loss.py
python Pinn/test_conditions.py
pytest tests/test_solver.py
cd Backend && pytest
```

### Using the trained model in your own code

```python
model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4)
model.load_state_dict(torch.load("Pinn/pinn.pt", weights_only=True))
model.eval()
```

Inputs are x, y, z, t, each of shape (N, 1), inside the unit cube with t from 0 to 1.

## Progress Tracker

| Week | Focus | Status |
|---|---|---|
| Week 1 | Heat equation, basic network, baseline solver, API, database schema, 3D scene | ✅ Done |
| Week 2 | Physics loss, initial and boundary losses, training, physics audit, API with the real model, heatmap | ✅ Done |
| Week 3 | Inverse problem (learn alpha from sensor data), time slider and charts | 🟡 In progress |
| Week 4 | GPU optimization, benchmarks, charts, polish | ⬜ Not started |

## Results

All results below are for the **test problem** (alpha = 0.1). The real blade conditions are not added yet.

**Layer-size experiment** (fit to the exact solution, 500 steps):

| Hidden | Layers | Parameters | Final loss |
|---|---|---|---|
| 16 | 2 | 369 | 2.01e-03 |
| 32 | 3 | 2,305 | 8.28e-04 |
| 64 | 4 | 12,865 | 4.59e-05 |
| 128 | 4 | 50,305 | 9.86e-05 |

**PINN training** (64 x 4 network, 5000 steps, Adam):

| Step | Total loss | Physics | Initial | Boundary |
|---|---|---|---|---|
| 1 | 7.41e-01 | 1.33e-03 | 7.11e-01 | 2.92e-02 |
| 5000 | 2.07e-05 | 1.27e-05 | 3.67e-06 | 4.31e-06 |

Relative error against the exact solution: **4.97e-03 (about 0.5%)**.

**PINN vs analytical solution** (100 x 100 grid, y = z = 0.5): MAE 0.0021, RMSE 0.0022, maximum error 0.0045.

**Physics audit** (slice y = z = 0.5; trained for t from 0 to 1):

| | Inside (t <= 1) | Outside (t > 1) |
|---|---|---|
| Mean residual | 2.90e-03 | 1.24e-02 |
| Mean error | 2.10e-03 | 4.32e-03 |

The PINN follows the physics well inside its training range and gets worse outside it, so the training range must cover the time window we want to predict.

**Known limits:** one trained model and one random seed; the blade mesh is normalized into the unit cube, so the heatmap shows the test problem on a blade-shaped surface and not real blade physics.

## Git Workflow

- Each member works **only on their own branch** and commits real work every day.
- Changes reach `main` through **pull requests**, merged by the team lead.
- After a merge, everyone merges `main` into their own branch.
- Never commit `.venv`, `node_modules`, `__pycache__`, `.env` files or the SQLite database (`*.db`).

## Tech Stack

Python, PyTorch, NumPy, SciPy, Matplotlib, FastAPI, SQLAlchemy, SQLite, React, Vite, Three.js, GitHub

## Acknowledgements

Project assigned by **Infotact Solutions** as part of the Data Science & ML internship program.
