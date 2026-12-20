# AeroTwin API Notes

## 1. API Endpoints

### GET /health
Checks whether the API is running.

**Response:**
```json
{"status": "healthy"}
```

### POST /predict
Accepts four input parameters:
- `x` – X coordinate
- `y` – Y coordinate
- `z` – Z coordinate
- `t` – Time

It returns the calculated temperature using the current placeholder formula:

`temperature = 100 + 2*x + 3*y + 4*z + 0.5*t`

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

## 3. Database Tables

The project uses SQLite with SQLAlchemy.

**Database location:** `Backend/database/aerotwin.db`

The following tables are created:

| Table | Purpose |
|---|---|
| `runs` | Stores run details and status |
| `parameters` | Stores x, y, z and t values |
| `losses` | Stores loss names and values |

The database tables are automatically created when the API starts.

## 4. Database Connection

The `connection.py` file creates the SQLAlchemy database engine and session factory (`SessionLocal`).

## 5. Endpoint Testing

The following endpoints were tested successfully using FastAPI Swagger UI:

- `GET /health` – API health check.
- `POST /predict` – Batch temperature prediction.
- `POST /runs` – Successfully saved a training run with parameters and losses.
- `GET /runs` – Successfully retrieved the saved training run with its parameters and losses.

All tested endpoints returned successful responses.
