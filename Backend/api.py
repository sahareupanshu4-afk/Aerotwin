
from fastapi import FastAPI

from database.connection import engine
from database.schema import Base

app = FastAPI(title="AeroTwin API")

Base.metadata.create_all(bind=engine)


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/predict")
def predict(x: float, y: float, z: float, t: float):
    temperature = 100 + 2 * x + 3 * y + 4 * z + 0.5 * t

    return {
        "x": x,
        "y": y,
        "z": z,
        "t": t,
        "temperature": temperature
    }
