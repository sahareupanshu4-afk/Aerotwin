# AeroTwin API Notes

## 1. API Endpoints

### GET /health
Checks whether the API is running.

**Response:**
```json
{"status": "healthy"}
```

### GET /predict
Accepts four input parameters:
- `x` – X coordinate
- `y` – Y coordinate
- `z` – Z coordinate
- `t` – Time

It returns the calculated temperature using the current placeholder formula:

`temperature = 100 + 2*x + 3*y + 4*z + 0.5*t`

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