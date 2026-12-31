# AeroTwin API Notes

## 1. API Endpoints

### GET /health

Checks whether the API is running.

**Example request:**
```http
GET /health
```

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

**Example request:**
```json
{
  "points": [[0.5, 0.1, 1.0, 0.5]]
}
```

**Example response:**
```json
{
  "temperatures": [0.6077615022659302]
}
```

The API uses a trained PyTorch model with 4 hidden layers and 64 neurons per layer.

### GET /timeseries

Returns temperature predictions over multiple time points at one fixed spatial location.

**Example request:**
```http
GET /timeseries?x=0.5&y=0.5&z=0.5&steps=5
```

It accepts:
- `x`, `y`, `z`: Spatial coordinates
- `steps`: Number of time points (default: 21)

The coordinates must be between 0 and 1. Time points are evenly distributed between 0 and 1.

It returns the fixed spatial coordinates, time values and corresponding predicted temperatures.

### POST /runs

Saves a training run in the SQLite database.

It accepts:
- `run_name`: Name of the training run
- `status`: Training status
- `parameters`: List of x, y, z and t values
- `losses`: List of loss names and values

### GET /runs

Retrieves all saved training runs, including run ID, name, status, creation time, parameters and loss values.

### POST /inverse-results

Saves inverse problem results in the SQLite database.

It accepts:
- `run_name`: Name of the inverse run
- `estimated_alpha`: Estimated thermal diffusivity
- `loss`: Final loss value

### GET /inverse-results

Retrieves saved inverse problem results, including result ID, run name, estimated alpha, loss and creation time.

**Example request:**
```http
GET /inverse-results
```

## 2. How to Run the API

From the project root, run:

```bash
python -m uvicorn api:app --reload --app-dir Backend
```

The API starts at:

`http://127.0.0.1:8000`

## 3. API Documentation

Open Swagger UI:

`http://127.0.0.1:8000/docs`

Swagger UI allows users to view and test available API endpoints.

## 4. Trained PINN Model

- Architecture: Fully connected neural network
- Hidden layers: 4
- Neurons per layer: 64
- Framework: PyTorch
- Model file: `Pinn/pinn.pt`

The trained model is loaded when the API starts and used for temperature predictions.

## 5. Database Tables

The project uses SQLite with SQLAlchemy.

**Database location:** `Backend/database/aerotwin.db`

| Table | Purpose |
|---|---|
| `runs` | Stores training run details and status |
| `parameters` | Stores x, y, z and t values |
| `losses` | Stores loss names and values |
| `inverse_results` | Stores estimated alpha and inverse problem loss |

Database tables are automatically created when the API starts.

## 6. Database Connection

The `connection.py` file creates the SQLAlchemy database engine and session factory (`SessionLocal`).

## 7. Sensor Data Format

The sensor dataset is stored in `data/sensor_data.csv`.

- Columns: `x, t, temperature`
- Number of rows: 1,000
- X range: 0 to 1
- Time range: 0 to 1
- True thermal diffusivity (alpha): 1.0
- Peak temperature: 100
- Noise standard deviation: 0.5

## 8. Endpoint Testing

The following endpoints were tested:

- `GET /health` - Successfully checked API status.
- `POST /predict` - Generated temperature predictions.
- `POST /predict` - Correctly rejected invalid input values.
- `GET /timeseries` - Returned time-series predictions.
- `POST /runs` - Saved training run information.
- `GET /runs` - Retrieved saved training runs.
- `POST /inverse-results` - Saved inverse problem results.
- `GET /inverse-results` - Retrieved saved inverse problem results.

Automated testing was performed using pytest.

**Previous test result: 4 passed, 0 failed.**

## 9. Docker Verification

The backend was built and tested using Docker.

**Build Docker image:**

```bash
docker build -t aerotwin-backend .
```

**Run the Docker container with persistent database storage:**

```powershell
docker run -d --name aerotwin-api -p 8000:8000 -v "${PWD}\Backend\database:/app/Backend/database" aerotwin-backend
```

The Docker container starts the FastAPI backend on port 8000.

The updated Docker image was successfully built and the container started successfully.

The following endpoints were verified locally:

- `GET /health` - Returned `healthy`.
- `POST /predict` - Returned temperature prediction `0.6077615022659302`.
- `GET /inverse-results` - Retrieved saved inverse problem results.
- `GET /timeseries` - Returned time-series predictions.

## 10. Hosted API Verification

The hosted API was tested on Render.

**Hosted API URL:**

`https://aerotwin-km9h.onrender.com`

The following endpoints were verified:

- `GET /health` - Returned `healthy`.
- `POST /predict` - Successfully generated temperature predictions.
- `GET /inverse-results` - Endpoint responded, but returned an empty response (`{}`) in the PowerShell output.
- `GET /timeseries` - Successfully returned time-series predictions.

**Prediction test input:**

```json
{
  "points": [[0.5, 0.1, 1.0, 0.5]]
}
```

**Observed hosted prediction:**

```json
{
  "temperatures": [0.6077614426612854]
}
```

The local Docker prediction and hosted prediction were very close, confirming consistent model behaviour for the tested input.

The hosted inverse-results endpoint did not display saved records during verification. The local Docker database returned saved inverse results.

## 11. Week 4 Day 1 Summary

- Merged the latest changes from the main branch into the backend branch.
- Built the updated Docker image successfully.
- Started and verified the updated Docker container.
- Tested all four main endpoints locally.
- Verified the hosted Render API.
- Confirmed that local and hosted PINN predictions were very close.
- Updated API documentation with endpoint examples and deployment verification results.