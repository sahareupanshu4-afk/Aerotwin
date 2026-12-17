
# December 15 Tasks

## 1. FastAPI Database Connection
- Connected FastAPI with SQLite using SQLAlchemy.
- Created database connection in `Backend/database/connection.py`.
- Created tables: runs, parameters, and losses.
- Tested database initialization successfully.

## 2. Mesh JSON Sharing
- Shared `data/blade_mesh.json` with Safura for 3D visualization.

## 3. Synthetic Sensor Data
- Created `data/generate_sensor_data.py`.
- Generated synthetic temperature readings with noise.
- Saved readings in `data/sensor_data.csv`.
- Verified 1,000 rows with x, t, and temperature columns.
