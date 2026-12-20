
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from database.connection import engine, SessionLocal
from database.schema import Base, Run, Parameter, Loss

app = FastAPI(title="AeroTwin API")

# Enable CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


# Request models
class PredictionRequest(BaseModel):
    points: list[list[float]]


class ParameterInput(BaseModel):
    x: float
    y: float
    z: float
    t: float


class LossInput(BaseModel):
    loss_name: str
    loss_value: float


class TrainingRunRequest(BaseModel):
    run_name: Optional[str] = None
    status: str = "completed"
    parameters: list[ParameterInput] = []
    losses: list[LossInput] = []


# Health check endpoint
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Prediction endpoint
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

    return {"temperatures": temperatures}


# Save a training run
@app.post("/runs")
def save_training_run(request: TrainingRunRequest):

    db = SessionLocal()

    try:
        new_run = Run(
            run_name=request.run_name,
            status=request.status
        )

        db.add(new_run)
        db.flush()

        for item in request.parameters:
            new_parameter = Parameter(
                run_id=new_run.id,
                x=item.x,
                y=item.y,
                z=item.z,
                t=item.t
            )
            db.add(new_parameter)

        for item in request.losses:
            new_loss = Loss(
                run_id=new_run.id,
                loss_name=item.loss_name,
                loss_value=item.loss_value
            )
            db.add(new_loss)

        db.commit()
        db.refresh(new_run)

        return {
            "message": "Training run saved successfully",
            "run_id": new_run.id,
            "run_name": new_run.run_name,
            "status": new_run.status
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save training run"
        )

    finally:
        db.close()


# List all training runs
@app.get("/runs")
def list_training_runs():

    db = SessionLocal()

    try:
        runs = db.query(Run).order_by(Run.id.desc()).all()

        results = []

        for run in runs:

            parameters = db.query(Parameter).filter(
                Parameter.run_id == run.id
            ).all()

            losses = db.query(Loss).filter(
                Loss.run_id == run.id
            ).all()

            results.append({
                "run_id": run.id,
                "run_name": run.run_name,
                "status": run.status,
                "created_at": run.created_at,
                "parameters": [
                    {
                        "x": p.x,
                        "y": p.y,
                        "z": p.z,
                        "t": p.t
                    }
                    for p in parameters
                ],
                "losses": [
                    {
                        "loss_name": loss.loss_name,
                        "loss_value": loss.loss_value
                    }
                    for loss in losses
                ]
            })

        return {"runs": results}

    finally:
        db.close()
