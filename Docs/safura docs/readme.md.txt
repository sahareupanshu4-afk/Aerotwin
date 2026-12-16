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
-