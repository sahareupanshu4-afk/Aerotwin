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

### GET /timeseries

Returns temperature predictions over multiple time points at one fixed spatial location.

It accepts:
- `x`: X coordinate
- `y`: Y coordinate
- `z`: Z coordinate
- `steps`: Number of time points (default: 21)

The coordinates must be between 0 and 1. The time points are evenly distributed between 0 and 1.

It returns:
- Fixed spatial coordinates
- List of time values
- Corresponding predicted temperatures

The temperatures are predicted using the trained PINN model.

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

### GET /inverse-results

Retrieves all saved inverse problem results from the SQLite database.

It returns:
- Result ID
- Run name
- Estimated thermal diffusivity (alpha)
- Loss value
- Creation date and time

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

The trained model is loaded when the API starts and is used for temperature predictions.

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

The following endpoints were tested using FastAPI Swagger UI:

- `GET /health` - Successfully checked API status.
- `POST /predict` - Generated temperature predictions using the trained PINN model.
- `POST /predict` - Correctly rejected invalid input values.
- `GET /timeseries` - Successfully returned 21 time points and 21 corresponding temperature predictions (HTTP 200).
- `POST /runs` - Saves training run information.
- `GET /runs` - Retrieves saved training runs.
- `POST /inverse-results` - Successfully saved estimated alpha and loss (HTTP 200).
- `GET /inverse-results` - Retrieves saved inverse problem results.

Automated testing was performed using pytest.

**Test result: 4 passed, 0 failed.**

## 9. Docker Verification

The backend was successfully built and tested using Docker.

**Build Docker image:**

```bash
docker build -t aerotwin-backend .
```

**Run the Docker container:**

```bash
docker run -d --name aerotwin-api -p 8000:8000 aerotwin-backend
```

The Docker container starts the FastAPI backend on port 8000.

The trained PINN model was verified inside the Docker image.

The following endpoints were tested locally using the Docker container:

- `GET /health` - Returned healthy status.
- `POST /predict` - Successfully generated temperature predictions.
- `GET /inverse-results` - Successfully retrieved inverse problem results.

## 10. Hosted API Verification

The hosted API was tested on Render.

**Hosted API URL:**

`https://aerotwin-km9h.onrender.com`

The following endpoints were verified:

- `GET /health` - HTTP 200 OK.
- `POST /predict` - Successfully generated temperature predictions using the trained PINN model.
- `GET /inverse-results` - HTTP 200 OK.

**Prediction test input:**

```json
{
  "points": [[0.5, 0.1, 1.0, 0.5]]
}
```

**Observed prediction output:**

```json
{
  "temperatures": [0.6077614426612854]
}
```

The hosted `/inverse-results` endpoint returned an empty list during verification because no inverse results had been saved in the hosted database at that time.

The local Docker API and hosted API were both successfully tested.
