# AeroTwin – Week 2 Work Notes

## December 18 – Collocation Point Generator

**Task:** Create a collocation point generator in `data/collocation.py`.

**Work completed:**
- Used NumPy to generate random collocation points.
- Generated 1,000 points containing x, y, z and t values.
- Used the blade mesh boundaries:
  - X: 0 to 1
  - Y: 0 to 0.2
  - Z: 0 to 2
  - Time: 0 to 1

**Testing:**
- Successfully executed the Python program.
- Verified the output shape as (1000, 4).
- Checked that all generated values were within the specified ranges.

**Result:** Collocation point generation and boundary verification completed successfully.

## December 19 – Batch Prediction API and Testing

**Work completed:**
- Updated the `/predict` endpoint to accept multiple points in one request.
- Added temperature predictions for each input point.
- Added three API tests for health check, batch prediction, and invalid input.
- Successfully ran all three tests.
- Deployed the FastAPI application on Render.
- Shared the live API URL and Swagger documentation with Safura for frontend integration.

**Live API:** https://aerotwin-km9h.onrender.com

## December 20 – Training Run API Endpoints

**Work completed:**
- Added a POST `/runs` endpoint to save training runs in the SQLite database.
- Added a GET `/runs` endpoint to retrieve saved training runs.
- Included training parameters and loss values in the saved records.
- Updated the API documentation.

**Testing:**
- Successfully saved a sample training run.
- Retrieved the saved run with its parameters and losses.
- Both endpoints returned successful responses.

**Result:** Training run saving and retrieval completed successfully.

## December 21 – Trained PINN Integration

**Work completed:**
- Added the trained PINN model files `Pinn/model.py` and `Pinn/pinn.pt`.
- Connected the trained PyTorch model to the `/predict` endpoint.
- Replaced the placeholder temperature formula with trained model predictions.
- Added input validation to accept values between 0 and 1.
- Updated the API documentation.

**Testing:**
- Tested real temperature predictions using Swagger UI.
- Checked input validation for invalid values.
- Successfully ran all three existing automated API tests.
- Deployed the updated API on Render.
- Verified real temperature predictions on the live API.

**Result:** The trained PINN model successfully generates temperature predictions through the live API.

## Blockers and Solutions

- The trained model was initially unavailable in the main branch. Retrieved the required model files from Upanshu's branch.
- The first Render deployment failed because PyTorch was not installed. Resolved this by installing CPU-only PyTorch through the Render Build Command.
- Successfully redeployed and verified the live API.

## What I Learned

- Generating collocation points using NumPy.
- Creating batch prediction and training run API endpoints using FastAPI.
- Storing and retrieving data using SQLite and SQLAlchemy.
- Loading a trained PyTorch model and using it for predictions.
- Testing API endpoints using Swagger UI and pytest.
- Deploying and troubleshooting a FastAPI application on Render.
- Working with Git branches, commits and pull requests.

## Week 2 Summary

Completed collocation point generation, batch prediction API, training run database endpoints and trained PINN integration. Tested the API locally and on Render and created a Week 2 pull request for review.
