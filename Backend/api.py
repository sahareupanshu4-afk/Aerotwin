
import math
import sys
from pathlib import Path
from typing import Optional

import torch
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database.connection import engine, SessionLocal
from database.schema import (
    Base,
    Run,
    Parameter,
    Loss,
    InverseResult
)


# -----------------------------------
# Project directory and imports
# -----------------------------------

PROJECT_ROOT = Path(__file__).resolve().parent.parent

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from Pinn.model import PINN


app = FastAPI(title="AeroTwin API")


# -----------------------------------
# CORS configuration
# -----------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------
# Create database tables
# -----------------------------------

Base.metadata.create_all(bind=engine)


# -----------------------------------
# Load the trained PINN model
# -----------------------------------

MODEL_PATH = PROJECT_ROOT / "Pinn" / "pinn.pt"

device = torch.device("cpu")

if not MODEL_PATH.is_file():
    raise FileNotFoundError(
        f"Trained PINN model not found at: {MODEL_PATH}"
    )

pinn_model = PINN(
    lb=[0, 0, 0, 0],
    ub=[1, 1, 1, 1],
    hidden=64,
    layers=4
)

pinn_model.load_state_dict(
    torch.load(
        MODEL_PATH,
        map_location=device,
        weights_only=True
    )
)

pinn_model.to(device)
pinn_model.eval()


# -----------------------------------
# Request models
# -----------------------------------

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
    parameters: list[ParameterInput] = Field(default_factory=list)
    losses: list[LossInput] = Field(default_factory=list)


class InverseResultRequest(BaseModel):
    run_name: Optional[str] = None
    estimated_alpha: float = Field(gt=0)
    loss: float = Field(ge=0)


# -----------------------------------
# Health check endpoint
# -----------------------------------

@app.get("/health")
def health_check():
    return {"status": "healthy"}


# -----------------------------------
# Real PINN temperature prediction
# -----------------------------------

@app.post("/predict")
def predict(request: PredictionRequest):

    if not request.points:
        return {"temperatures": []}

    for point in request.points:

        if len(point) != 4:
            raise HTTPException(
                status_code=400,
                detail="Each point must contain x, y, z and t"
            )

        if not all(math.isfinite(value) for value in point):
            raise HTTPException(
                status_code=400,
                detail="All input values must be finite numbers"
            )

        if any(value < 0 or value > 1 for value in point):
            raise HTTPException(
                status_code=400,
                detail="All input values must be between 0 and 1"
            )

    inputs = torch.tensor(
        request.points,
        dtype=torch.float32,
        device=device
    )

    x = inputs[:, 0:1]
    y = inputs[:, 1:2]
    z = inputs[:, 2:3]
    t = inputs[:, 3:4]

    with torch.no_grad():
        predictions = pinn_model(x, y, z, t)

    temperatures = predictions.squeeze(1).cpu().tolist()

    return {"temperatures": temperatures}


# -----------------------------------
# Temperature time-series endpoint
# -----------------------------------

@app.get("/timeseries")
def get_temperature_timeseries(
    x: float = Query(..., ge=0, le=1),
    y: float = Query(..., ge=0, le=1),
    z: float = Query(..., ge=0, le=1),
    steps: int = Query(21, ge=2, le=201)
):

    coordinates = [x, y, z]

    if not all(math.isfinite(value) for value in coordinates):
        raise HTTPException(
            status_code=400,
            detail="Coordinates must be finite numbers"
        )

    # Generate equally spaced time values from 0 to 1
    times = [
        i / (steps - 1)
        for i in range(steps)
    ]

    # Create points at the same spatial location
    points = [
        [x, y, z, time]
        for time in times
    ]

    inputs = torch.tensor(
        points,
        dtype=torch.float32,
        device=device
    )

    # Predict temperatures using the trained PINN
    with torch.no_grad():
        predictions = pinn_model(
            inputs[:, 0:1],
            inputs[:, 1:2],
            inputs[:, 2:3],
            inputs[:, 3:4]
        )

    temperatures = predictions.squeeze(1).cpu().tolist()

    return {
        "point": {
            "x": x,
            "y": y,
            "z": z
        },
        "times": times,
        "temperatures": temperatures
    }


# -----------------------------------
# Save a training run
# -----------------------------------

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


# -----------------------------------
# List all training runs
# -----------------------------------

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


# -----------------------------------
# Save inverse problem results
# -----------------------------------

@app.post("/inverse-results")
def save_inverse_result(request: InverseResultRequest):

    if (
        not math.isfinite(request.estimated_alpha)
        or not math.isfinite(request.loss)
    ):
        raise HTTPException(
            status_code=422,
            detail="Alpha and loss must be finite numbers"
        )

    db = SessionLocal()

    try:
        new_result = InverseResult(
            run_name=request.run_name,
            estimated_alpha=request.estimated_alpha,
            loss=request.loss
        )

        db.add(new_result)
        db.commit()
        db.refresh(new_result)

        return {
            "message": "Inverse result saved successfully",
            "id": new_result.id,
            "run_name": new_result.run_name,
            "estimated_alpha": new_result.estimated_alpha,
            "loss": new_result.loss,
            "created_at": new_result.created_at
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save inverse result"
        )

    finally:
        db.close()


# -----------------------------------
# Retrieve saved inverse problem results
# -----------------------------------

@app.get("/inverse-results")
def get_inverse_results():

    db = SessionLocal()

    try:
        results = db.query(InverseResult).order_by(
            InverseResult.id.desc()
        ).all()

        return {
            "inverse_results": [
                {
                    "id": result.id,
                    "run_name": result.run_name,
                    "estimated_alpha": result.estimated_alpha,
                    "loss": result.loss,
                    "created_at": result.created_at
                }
                for result in results
            ]
        }

    finally:
        db.close()
