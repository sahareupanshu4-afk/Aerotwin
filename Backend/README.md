# AeroTwin Backend

The AeroTwin backend is built using FastAPI. It provides APIs for temperature prediction and training run management.

## 1. How to Run the API

Open the terminal in the project root and run:

```bash
cd Backend
uvicorn api:app --reload
```

The API will run at:

`http://127.0.0.1:8000`

## 2. API Documentation

Open the following URL to test the API using Swagger UI:

`http://127.0.0.1:8000/docs`

## 3. Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Checks API status |
| POST | `/predict` | Predicts temperatures |
| POST | `/runs` | Saves training runs |
| GET | `/runs` | Retrieves training runs |

## 4. Running Tests

Open the terminal inside the `Backend` folder and run:

```bash
pytest
```

This runs the backend API tests.