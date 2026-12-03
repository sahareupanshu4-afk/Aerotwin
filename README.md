# AeroTwin: Physics-Informed Digital Twin for Turbine Blade Thermal Analysis

> Infotact Solutions Internship | Data Science & ML Engineering | Project 1

AeroTwin uses a **Physics-Informed Neural Network (PINN)** to predict how heat spreads across a turbine blade. Instead of relying only on large sensor datasets, the model is penalized during training whenever its predictions break the heat equation, so results stay physically realistic even where no data exists. Predictions are shown on an interactive 3D dashboard.

## Team

| Member | Role | GitHub Branch |
|---|---|---|
| [upanshu] | Team Lead + PINN Core | `upanshu` |
| [ganershwara] | Inverse Problem + Validation | `ganershwara` |
| [kaveri] | Data + Backend | `kaveri` |
| [safura] | Frontend + Visualization | `safura` |

## Project Overview

- **Problem:** Standard neural networks need massive datasets and can violate physical laws. CFD simulations are accurate but slow and expensive.
- **Solution:** A PINN that learns temperature T(x, y, z, t) by minimizing data loss + PDE residual loss + boundary/initial condition loss.
- **Output:** A web dashboard that overlays predicted temperature as a heatmap on the blade geometry, with a time slider.

## Key Modules

1. **PINN Engine (PyTorch / DeepXDE):** forward and inverse solvers for the heat equation
2. **Physics-Based Loss:** PDE residual, boundary and initial condition terms
3. **Data & Meshing:** collocation point generation, blade mesh preparation
4. **Backend API (FastAPI) + Database:** serves predictions, stores training runs
5. **Digital Twin Dashboard (React + Three.js + Plotly):** 3D heatmap, time playback, comparison charts

## Repository Structure

```
aerotwin/
├── pinn/          # model, physics loss, training scripts
├── data/          # meshing, collocation points, sample data
├── backend/       # FastAPI app and database code
├── frontend/      # React + Three.js dashboard
├── docs/          # weekly notes, work distribution, reports
└── README.md
```

## Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### Backend and ML
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## How to Run

```bash
# Train the PINN
python pinn/train.py

# Start the API
uvicorn backend.main:app --reload
```

> Update these commands as the project develops.

## Progress Tracker

| Week | Focus | Status |
|---|---|---|
| Week 1 | Heat equation, basic network, React + 3D scaffold | ⬜ Not started |
| Week 2 | Physics loss, collocation points, heatmap rendering | ⬜ Not started |
| Week 3 | Inverse problem, time slider | ⬜ Not started |
| Week 4 | GPU optimization, charts, polish | ⬜ Not started |

## Results

_Add plots, error maps, benchmark tables and dashboard screenshots here as they become available._

## Git Workflow

- Each member works **only on their own branch** (`member-[name]`) and commits daily.
- Changes reach `main` through **pull requests**, merged by the team lead.
- Write clear commit messages, for example `Add autograd PDE residual loss`.

## Tech Stack

Python, PyTorch, DeepXDE, NumPy, Matplotlib, FastAPI, SQLite, React, Three.js, Plotly, GitHub

## Acknowledgements

Project assigned by **Infotact Solutions** as part of the Data Science & ML internship program.
