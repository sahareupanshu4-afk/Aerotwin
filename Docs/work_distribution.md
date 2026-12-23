# Work Distribution Document

**Project:** Project 1: AeroTwin (Physics-Informed Neural Networks)
**Program:** Infotact Solutions, Data Science & ML Internship (Batch-24)
**Team Lead:** Upanshu
**Repository:** https://github.com/sahareupanshu4-afk/Aerotwin
**Prepared on:** 15 December 2026

## 1. Team and Roles

| Member | Role | GitHub Branch | Notes Folder |
|---|---|---|---|
| Upanshu | Team Lead + PINN Core | `upanshu` | `docs/upanshu/` |
| Ganeswara | Inverse Problem + Validation | `ganeswara` | `docs/ganeswara/` |
| Kaveri | Data + Backend | `kaveri` | `docs/kaveri/` |
| Safura | Frontend + Visualization | `safura` | `docs/safura/` |

## 2. Responsibilities

**Upanshu (Team Lead + PINN Core)**
- PINN architecture, physics loss and training loop
- Repository, branch and merge management, dashboard integration
- Work distribution, communication, lag reports and review attendance

**Ganeswara (Inverse Problem + Validation)**
- Analytical and finite-difference baseline solvers
- Error metrics, comparison plots and physics audit
- Inverse problem (trainable thermal diffusivity) and benchmarks

**Kaveri (Data + Backend)**
- Blade mesh preparation and collocation points
- FastAPI backend and database for runs and predictions
- Data export for the frontend, API polish and deployment

**Safura (Frontend + Visualization)**
- React + Three.js dashboard and 3D blade rendering
- Temperature heatmap, time slider and Plotly charts
- UI polish and demo

## 3. Project 1 (AeroTwin) Week-wise Plan

### Week 1 (Dec 10 to Dec 17): Foundations

| Member | Tasks |
|---|---|
| Upanshu | Heat equation notes; PyTorch network (x, y, z, t to T) with input normalization; tests; layer-size experiment; code cleanup; Work Distribution Document |
| Ganeswara | Notes on the 1D heat equation; analytical solution; finite-difference solver; comparison plot; error metric |
| Kaveri | FastAPI skeleton (`/health`, dummy `/predict`); database schema; blade mesh script; mesh JSON export; API connected to the database |
| Safura | React + Vite app; Three.js canvas; orbit controls and lighting; page layout; color legend; load mesh from JSON |

### Week 2 (Dec 17 to Dec 24): PINN Core

| Member | Tasks |
|---|---|
| Upanshu | Physics loss with autograd; initial and boundary condition losses; training loop |
| Ganeswara | Compare PINN against the baseline; error maps; check the residual in regions without data |
| Kaveri | Collocation point generator; real `/predict` endpoint using the trained model |
| Safura | Map predicted temperature to a color gradient on the mesh (heatmap) |

### Week 3 and Week 4: Inverse Problem and Optimization

Dates to be confirmed on the dashboard.

| Member | Week 3 | Week 4 |
|---|---|---|
| Upanshu | Support inverse training; tune loss weights | GPU optimization; L-BFGS refinement; integration; README |
| Ganeswara | Make the thermal diffusivity trainable; mock sensor data; show recovery | Benchmark PINN against the traditional solver |
| Kaveri | Store runs and inferred parameters; serve time-series predictions | Deployment; API polish; final export |
| Safura | Time slider to scrub through the time window | Analytic charts; UI polish; demo |

## 4. Project 2

Project 2 will be assigned by Infotact Solutions. Tasks will be distributed in the same way before it starts, and roles may rotate so every member works on different parts of the system.

## 5. Working Rules

**GitHub**
- Each member commits only to their own branch, with real work (50+ changed characters) every day.
- Merging into `main` is done by the Team Lead through pull requests.
- The team repository is connected to the Infotact dashboard.

**Communication**
- Dedicated WhatsApp group for the team.
- Members reply to project messages within 24 hours.
- Daily update by 9 PM: "Today I committed: ___".
- Weekly check-in call and a team demo at the end of each week.

**Unresponsive members**
- A member silent for 48 hours is contacted on all channels.
- After 48 hours, the Team Lead informs Infotact Solutions with screenshots.
- Remaining members continue, and this document is updated with the revised task allocation.

## 6. Reviews

| Review | Window (as per dashboard) | Covers |
|---|---|---|
| Mid Review | To be confirmed | Weeks 1 and 2 |
| Final Review | To be confirmed | Weeks 3 and 4 |

Each member must be able to explain the whole project in the viva, and not only their own part.

## 7. Revision History

| Date | Change | Updated by |
|---|---|---|
| 15 December 2026 | First version | Upanshu |
