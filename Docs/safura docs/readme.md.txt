# AeroTwin – Frontend Progress Notes (Dec 13)

## What I Built
React + Vite Setup: Initialized the frontend project inside the `frontend/` folder using Vite and configured the development environment.
Three.js 3D Scene: Integrated Three.js (with React Three Fiber) to create a 3D canvas and loaded a placeholder mesh representing a turbine blade as part of the Week 1 3D scaffolding.
Controls & Lighting: Added `OrbitControls` so users can smoothly rotate and zoom around the 3D scene, along with ambient and directional lighting to properly illuminate the mesh.

## How to Run It
1. Navigate to the frontend directory:
   cd frontend

2. Install the required packages:
   npm install
   
3. Start the local Vite development server:
   npm run dev

## Problems Faced & Fixes
Issue: Setting up the Three.js canvas inside React caused dependency version mismatches and made the placeholder mesh appear dark/flat at first.
Fix: Installed compatible versions of `three` and `@react-three/fiber` / `@react-three/drei`, and added proper light sources (`ambientLight` and `directionalLight`) alongside `OrbitControls` so the geometry is clearly visible from every angle. *(Feel free to swap this with any specific bug you ran into!)*

## What I'll Do Next
Replace Placeholder Mesh:** Swap out the basic placeholder geometry for a proper 3D turbine blade CAD model.


# AeroTwin Frontend — 3D Thermal Simulation Dashboard

Interactive React + Three.js dashboard for visualizing thermal distribution across a turbine blade mesh.

## Tech Stack
- **React** + **Vite**
- **Three.js** / **React Three Fiber** (`@react-three/fiber`, `@react-three/drei`)

## Prerequisites
- **Node.js** (v18 or higher)
- **npm**

## Setup & Installation
1. Open a terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the App Locally
Start the Vite development server:
```bash
npm run dev
```
Open the local URL shown in the terminal (default: `http://localhost:5173`) in your browser.

## Current Features (Week 1)
- **Dashboard Layout & Header:** Simulation workspace header and clean viewport framing.
- **3D Turbine Blade Viewport:** Interactive Three.js canvas rendering the placeholder turbine blade mesh.
- **Camera & Lighting:** Ambient and directional lighting with `OrbitControls` (drag to rotate, scroll to zoom).
- **Thermal Color Legend:** Blue-to-red temperature scale indicator.
 safura


Week 2, Day 3 — December 19, 2026

Tasks Completed:
• Created Frontend/src/api.js with fetchTemperatures(points) to send batch [x, y, z, t] vertex coordinates to the /predict endpoint.
• Updated Frontend/src/App.jsx to dynamically colour the 3D turbine blade mesh vertices from predicted temperatures and scale the thermal gradient legend (min to max Kelvin).
• Added a live API status badge (Live PINN Thermal Field) with automatic dummy-data fallback when the endpoint is unreachable.
• Verified end-to-end live API integration locally against a CORS-enabled FastAPI mock server.
• Configured VITE_API_URL=https://aerotwin-km9h.onrender.com in Frontend/.env.
Blockers / Notes:
## Week 2, Day 4 (Dec 20)
- Added loading and error states (with an error alert banner and Retry button) for `/predict` API requests in `src/api.js` and `src/App.jsx`.
- Added a 15-second timeout via `AbortController` to handle Render backend cold starts.
- Built a Simulation Time (`t`) slider (`0.0s` – `1.0s`) with debounced `/predict` calls to dynamically recolor the turbine blade mesh over time.

## Dec 21, 2026 – Live `/predict` Heatmap, `blade_mesh.json` & Time Slider Integration

### Tasks Completed
- **Integrated `blade_mesh.json` into 3D Scene:** Replaced the placeholder geometry with Kaveri's `blade_mesh.json` (`vertices` and `faces` loaded into a Three.js `BufferGeometry`), centered visually in the viewport with OrbitControls and studio lighting.
- **Resolved `/predict` Coordinate Normalization (`400` Error):** Precomputed `[0, 1]` normalized coordinates from the raw mesh bounding box (`z` scaled from `[0, 2.0]` to `[0, 1]`) so all `[x, y, z, t]` inputs satisfy the backend's `[0, 1]` validation constraints.
- **Live Thermal Heatmap & Time Slider:** Connected the time slider (`t` from `0.00` to `1.00` in `0.05` steps) to `/predict`, dynamically updating vertex colors along the blue-to-red thermal gradient and syncing the Kelvin (K) legend scale with live predicted temperature ranges.
- **Error Handling & Documentation:** Verified loading states, abort/timeout handling in `api.js`, fallback rendering, and documented setup/run steps in `Frontend/README.md`.

### Status
- **Completed:** Full end-to-end frontend integration with Kaveri's `blade_mesh.json` and live `/predict` endpoint.
- **Next Steps:** Commit and push final updates to the `safura` branch on GitHub.
-
# AeroTwin Frontend

Interactive 3D turbine blade thermal digital twin (`AeroTwin Studio`) built with React, Vite, and React Three Fiber.

## Features (Week 2)
- Custom sculpted, twisted, and tapered airfoil mesh built with Three.js `Shape` and `ExtrudeGeometry` plus interactive `OrbitControls`.
- Post-twist bounding-box normalization mapping mesh vertices into `[0, 1]` and posting `[x, y, z, t]` batches to `POST /predict` via `src/api.js` (`fetchTemperatures`).
- Debounced simulation time slider (`t` from `0.00` to `1.00 s`, step `0.05`, `150 ms` debounce).
- Dynamic 4-stop thermal vertex heatmap (`#2563eb` -> `#06b6d4` -> `#facc15` -> `#ef4444`) scaled per time step with a live Kelvin legend (`min`, `mid`, `max`).
- 60-second request timeout for Render cold starts, manual `Retry` banner, and dummy thermal field fallback on error.

## Environment Setup
Create `frontend/.env`:

```env
VITE_API_URL=https://aerotwin-km9h.onrender.com
```

## API Contract
- **Endpoint:** `POST ${VITE_API_URL}/predict`
- **Request:** `{ "points": [[x, y, z, t], ...] }` (normalized to `[0, 1]`)
- **Response:** `{ "temperatures": [number, ...] }`

## Run Locally
```bash
cd frontend
npm install
npm run dev
```
-
 ## Dashboard Features

- **3D Thermal Field & Time Slider:** Queries `/predict` across normalized blade coordinates and time steps.
- **Temperature-Over-Time Chart:** Plots live probe temperatures from `/timeseries` (falling back to `/predict` probe points if `/timeseries` is unavailable).
- **Inverse Result Panel (α):** Loads saved inverse runs from `/inverse-results` with run selection and null-safe formatting. Each saved run reports one blade-wide `estimated_alpha` value, so it changes when switching runs rather than across `(x, y, z, t)`.

### Screenshots

![AeroTwin Studio Dashboard](../Docs/safura/screenshots/dashboard.png)
![Inverse Result Panel](../Docs/safura/screenshots/inverse-panel.png)