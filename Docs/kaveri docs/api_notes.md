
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
- `x`: X coordinate
- `y`: Y coordinate
- `z`: Z coordinate
- `t`: Time

All input values must be between 0 and 1.

The API uses a trained PyTorch model with 4 hidden layers and 64 neurons per layer to generate temperature predictions.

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

### POST /inverse-results
Saves inverse problem results in the SQLite database.

It accepts:
- `run_name`: Name of the inverse run
- `estimated_alpha`: Estimated thermal diffusivity
- `loss`: Final loss value

It returns a success message, result ID, estimated alpha and loss.

## 2. How to Run the API

Open the terminal in the project root and run:

```bash
python -m uvicorn api:app --reload --app-dir Backend
```

The API will start at:

`http://127.0.0.1:8000`

## 3. API Documentation

Open the following URL to access Swagger UI:

`http://127.0.0.1:8000/docs`

It allows users to view and test the available API endpoints.

## 4. Trained PINN Model

- Model architecture: Fully connected neural network.
- Hidden layers: 4
- Neurons per layer: 64
- Framework: PyTorch
- Model file: `Pinn/pinn.pt`

The trained model is loaded when the API starts and is used by the `/predict` endpoint.

## 5. Database Tables

The project uses SQLite with SQLAlchemy.

**Database location:** `Backend/database/aerotwin.db`

The following tables are created:

| Table | Purpose |
|---|---|
| `runs` | Stores training run details and status |
| `parameters` | Stores x, y, z and t values |
| `losses` | Stores loss names and values |
| `inverse_results` | Stores estimated alpha and inverse problem loss |

The database tables are automatically created when the API starts.

## 6. Database Connection

The `connection.py` file creates the SQLAlchemy database engine and session factory (`SessionLocal`).

## 7. Endpoint Testing

The following endpoints were tested using FastAPI Swagger UI:

- `GET /health` - Successfully checked API status.
- `POST /predict` - Generated temperature predictions using the trained PINN model.
- `POST /predict` - Correctly rejected invalid input values.
- `POST /runs` - Saves training run information.
- `GET /runs` - Retrieves saved training runs.
- `POST /inverse-results` - Successfully saved estimated alpha and loss with HTTP 200.

Automated testing was also performed using pytest.

**Test result:** 3 passed, 0 failed.
