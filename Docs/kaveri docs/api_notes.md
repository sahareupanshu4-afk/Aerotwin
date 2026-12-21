# AeroTwin API Notes

## 1. API Endpoints

### GET /health
Checks whether the API is running.

**Response:**
```json
{"status": "healthy"}
```

### POST /predict
Uses the trained PINN model (`Pinn/pinn.pt`) to predict temperatures.

It accepts four input parameters:
- `x` – X coordinate
- `y` – Y coordinate
- `z` – Z coordinate
- `t` – Time

All input values must be between 0 and 1.

The API uses a trained PyTorch model with 4 hidden layers and 64 neurons per layer. It returns predicted temperatures using the trained model instead of the previous placeholder formula.

### POST /runs
Saves a training run in the SQLite database.

It accepts:
- `run_name`: Name of the training run
- `status`: Training status
- `parameters`: List of x, y, z and t values
- `losses`: List of loss names and values

It returns a success message, run ID, run name and status.

### GET /runs
Retrieves all saved training runs from the database, including:
- Run ID, name and status
- Creation date and time
- Saved parameters
- Saved loss values

## 2. How to Run the API

Open the terminal in the project root and run:

```bash
python -m uvicorn api:app --reload --app-dir Backend
```

The API will start locally.

## 3. Trained PINN Model

- Model architecture: Fully connected neural network.
- Hidden layers: 4
- Neurons per layer: 64
- Framework: PyTorch
- Model file: `Pinn/pinn.pt`

The trained model is loaded when the API starts. The current model was trained on a heat-equation test problem.

## 4. Database Tables

The project uses SQLite with SQLAlchemy.

**Database location:** `Backend/database/aerotwin.db`

The following tables are created:

| Table | Purpose |
|---|---|
| `runs` | Stores run details and status |
| `parameters` | Stores x, y, z and t values |
| `losses` | Stores loss names and values |

The database tables are automatically created when the API starts.

## 5. Database Connection

The `connection.py` file creates the SQLAlchemy database engine and session factory (`SessionLocal`).

## 6. Endpoint Testing

The following endpoints were tested successfully using FastAPI Swagger UI:

- `GET /health` – API health check.
- `POST /predict` – Successfully generated temperature predictions using the trained PINN model.
- `POST /predict` – Correctly rejected inputs outside the allowed range with a 400 error.
- `POST /runs` – Successfully saved a training run with parameters and losses.
- `GET /runs` – Successfully retrieved saved training runs.

Automated testing was also performed using pytest.

**Test result:** 3 passed, 0 failed.