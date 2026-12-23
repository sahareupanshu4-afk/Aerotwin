AeroTwin: Physics-Informed Digital Twin for Turbine Blade Thermal Analysis

Infotact Solutions Internship | Data Science & ML Engineering | Project 1

AeroTwin uses a Physics-Informed Neural Network (PINN) to predict how heat spreads across a turbine blade. Instead of relying only on large sensor datasets, the model is penalized during training whenever its predictions break the heat equation, so results stay physically realistic even where no data exists. Predictions are shown on an interactive 3D dashboard.

Team
Member	Role	GitHub Branch	Notes Folder
Upanshu	Team Lead + PINN Core	upanshu	docs/upanshu/
Ganeswara	Inverse Problem + Validation	ganershwara	docs/ganeswara/
Kaveri	Data + Backend	kaveri	docs/kaveri/
Safura	Frontend + Visualization	safura	docs/safura/
Project Overview
Problem: Standard neural networks need massive datasets and can violate physical laws. CFD simulations are accurate but slow and expensive.
Solution: A PINN that learns temperature T(x, y, z, t) by minimizing physics loss + initial condition loss + boundary condition loss.
Output: A web dashboard that overlays predicted temperature as a heatmap on the blade geometry, with a time slider.

The heat equation we solve:

dT/dt = alpha * (d2T/dx2 + d2T/dy2 + d2T/dz2)
Key Modules
PINN Engine (PyTorch): network, physics loss, initial and boundary losses, training loop
Validation: analytical and finite-difference baseline solvers, error maps, physics audit
Data & Meshing: blade mesh, collocation points, synthetic sensor data
Backend API (FastAPI) + Database (SQLite): serves predictions, stores training runs
Digital Twin Dashboard (React + Three.js): 3D heatmap, time slider, charts
Repository Structure
Aerotwin/
├── Pinn/
│   ├── model.py              # PINN network with input normalization
│   ├── physics_loss.py       # heat equation residual (autograd)
│   ├── conditions.py         # initial and boundary condition losses
│   ├── train.py              # training loop
│   ├── audit.py              # physics audit (residual and error maps)
│   ├── experiment_layers.py  # layer-size experiment
│   ├── pinn.pt               # trained weights (test problem)
│   └── test_*.py             # tests
├── data/                     # mesh, collocation points, sensor data
├── backend/                  # FastAPI app and database code
├── frontend/                 # React + Three.js dashboard
├── docs/                     # team documents and per-member notes
├── requirements.txt
└── README.md
Setup
Prerequisites
Python 3.11 or newer
Node.js 18 or newer (for the frontend)
Git
Python environment

Run from the project root:

bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# Mac/Linux: source .venv/bin/activate
pip install torch
pip install -r requirements.txt
Frontend
bash
cd frontend
npm install
How to Run

All commands run from the project root with the virtual environment active.

bash
# Run the tests
python Pinn/test_model.py
python Pinn/test_physics_loss.py
python Pinn/test_conditions.py

# Train the PINN (add a number for a quick run, for example: python Pinn/train.py 500)
python Pinn/train.py

# Physics audit (needs Pinn/pinn.pt)
python Pinn/audit.py

# Start the API
uvicorn backend.main:app --reload
# then open http://127.0.0.1:8000/docs

# Start the frontend (in a second terminal)
cd frontend
npm run dev
# then open http://localhost:5173

To load the trained model in your own code:

python
model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4)
model.load_state_dict(torch.load("Pinn/pinn.pt", weights_only=True))
model.eval()

Inputs are x, y, z, t, each of shape (N, 1), inside the unit cube with t from 0 to 1.

Progress Tracker
Week	Focus	Status
Week 1	Heat equation, basic network, baseline solver, API, database schema, 3D scene	✅ Done
Week 2	Physics loss, initial and boundary losses, training, physics audit, heatmap, collocation points	🟡 Core PINN done. API integration and heatmap being finished
Week 3	Inverse problem (trainable alpha), time slider	⬜ Not started
Week 4	GPU optimization, charts, polish	⬜ Not started
Results

All results below are for the test problem: heat equation with alpha = 0.1, starting temperature sin(pi * x), and temperature 0 at x = 0 and x = 1. The real blade conditions are not added yet.

Layer-size experiment (fit to the exact solution, 500 steps):

Hidden	Layers	Parameters	Final loss
16	2	369	2.01e-03
32	3	2,305	8.28e-04
64	4	12,865	4.59e-05
128	4	50,305	9.86e-05

PINN training (64 x 4 network, 5000 steps, Adam):

Step	Total loss	Physics	Initial	Boundary
1	7.41e-01	1.33e-03	7.11e-01	2.92e-02
5000	2.07e-05	1.27e-05	3.67e-06	4.31e-06

Relative error against the exact solution: 4.97e-03 (about 0.5%).

Physics audit (slice y = z = 0.5; trained for t from 0 to 1):

	Inside (t <= 1)	Outside (t > 1)
Mean residual	2.90e-03	1.24e-02
Mean error	2.10e-03	4.32e-03

The PINN follows the physics well inside its training range and gets worse outside it, so the training range must cover the time window we want to predict.

Git Workflow
Each member works only on their own branch and commits real work every day.
Changes reach main through pull requests, merged by the team lead.
After a merge, everyone merges main into their own branch.
Do not commit .venv, node_modules, __pycache__, .env or large data files.
Tech Stack

Python, PyTorch, NumPy, Matplotlib, FastAPI, SQLite, React, Three.js, Plotly, GitHub

Acknowledgements

Project assigned by Infotact Solutions as part of the Data Science & ML internship program.