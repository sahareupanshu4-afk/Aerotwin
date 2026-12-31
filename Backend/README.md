# AeroTwin Backend

The AeroTwin backend is built using **FastAPI** and Python. It provides APIs for turbine blade temperature prediction using a trained Physics-Informed Neural Network (PINN), training run management, and inverse problem result storage and retrieval.

## 1. Features

- Temperature prediction using the trained PINN model.
- Batch prediction through the `/predict` endpoint.
- Training run management.
- Storage and retrieval of inverse problem results.
- SQLite database integration.
- Docker support for backend deployment.

## 2. How to Run the API Locally

Open PowerShell in the project root and activate the virtual environment.

```bash
cd Backend
uvicorn api:app --reload
```

The API runs at:

`http://127.0.0.1:8000`

## 3. API Documentation

Open Swagger UI to view and test the API endpoints:

`http://127.0.0.1:8000/docs`

## 4. Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Checks API status |
| POST | `/predict` | Predicts temperatures using the PINN model |
| POST | `/runs` | Saves training run information |
| GET | `/runs` | Retrieves training runs |
| POST | `/inverse-results` | Saves inverse problem results |
| GET | `/inverse-results` | Retrieves saved inverse results |

## 5. Prediction Input

The `/predict` endpoint accepts a list of points.

Each point contains four values:

`[x, y, z, t]`

Example request:

```json
{
  "points": [[0.5, 0.1, 1.0, 0.5]]
}
```

The response contains predicted temperatures:

```json
{
  "temperatures": [0.6077]
}
```

The prediction value above is an example from a tested model run.

## 6. Database

The backend uses SQLite to store training run information, parameters, losses, and inverse problem results.

Database location:

`Backend/database/aerotwin.db`

## 7. Docker

Build the backend Docker image from the project root:

```bash
docker build -t aerotwin-backend .
```

Run the container:

```bash
docker run -d --name aerotwin-api -p 8000:8000 aerotwin-backend
```

The trained PINN model is included in the Docker image.

## 8. Running Tests

Open the terminal inside the `Backend` folder and run:

```bash
python -m pytest tests/ -v
```

This runs the backend API tests.