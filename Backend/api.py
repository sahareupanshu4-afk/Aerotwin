
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from database.connection import engine
from database.schema import Base

app = FastAPI(title="AeroTwin API")

Base.metadata.create_all(bind=engine)


class PredictionRequest(BaseModel):
    points: list[list[float]]


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/predict")
def predict(request: PredictionRequest):

    temperatures = []

    for point in request.points:

        if len(point) != 4:
            raise HTTPException(
                status_code=400,
                detail="Each point must contain x, y, z and t"
            )

        x, y, z, t = point

        temperature = 100 + 2 * x + 3 * y + 4 * z + 0.5 * t

        temperatures.append(temperature)

    return {
        "temperatures": temperatures
    }
print("REGISTERED ROUTES:")
for route in app.routes:
    print(route.path)