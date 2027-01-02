
import time
import re
import numpy as np
import torch
import torch.nn as nn

from pathlib import Path


# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "Pinn" / "pinn.pt"

RESULT_PATH = (
    BASE_DIR / "Docs" / "ganeswara" / "benchmark_results.txt"
)

ALPHA = 0.1

GRID_SIZE = 101

Y_VALUE = 0.5
Z_VALUE = 0.5

TIMES = [0.01, 0.02, 0.05]

REPEATS = 5

DEVICE = torch.device("cpu")


# ==========================================
# 2. PINN MODEL ARCHITECTURE
# ==========================================

class PINN(nn.Module):

    def __init__(self):
        super().__init__()

        self.net = nn.Sequential(
            nn.Linear(4, 64),
            nn.Tanh(),

            nn.Linear(64, 64),
            nn.Tanh(),

            nn.Linear(64, 64),
            nn.Tanh(),

            nn.Linear(64, 64),
            nn.Tanh(),

            nn.Linear(64, 1)
        )

    def forward(self, x):

        return self.net(x)


# ==========================================
# 3. LOAD TRAINED PINN
# ==========================================

def load_pinn():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"PINN model not found: {MODEL_PATH}"
        )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )

    if not isinstance(checkpoint, dict):
        raise ValueError("Unexpected checkpoint format.")

    # Extract state dictionary
    state = checkpoint.get(
        "model_state_dict",
        checkpoint.get("state_dict", checkpoint)
    )

    if not isinstance(state, dict):
        raise ValueError("Invalid model state dictionary.")

    # Create model
    model = PINN()

    # Load neural network weights and biases
    model_state = model.state_dict()

    for key in model_state:

        if key not in state:
            raise ValueError(
                f"Missing parameter in checkpoint: {key}"
            )

        if model_state[key].shape != state[key].shape:
            raise ValueError(
                f"Shape mismatch for {key}"
            )

        model_state[key] = state[key]

    model.load_state_dict(model_state)

    # Load normalization values
    if "lb" not in state or "ub" not in state:
        raise ValueError(
            "Checkpoint does not contain lb and ub normalization values."
        )

    lb = torch.as_tensor(
        state["lb"],
        dtype=torch.float32,
        device=DEVICE
    )

    ub = torch.as_tensor(
        state["ub"],
        dtype=torch.float32,
        device=DEVICE
    )

    if lb.numel() != 4 or ub.numel() != 4:
        raise ValueError(
            "Expected four input normalization values."
        )

    model.to(DEVICE)
    model.eval()

    return model, lb, ub


# ==========================================
# 4. INITIAL CONDITION
# ==========================================

def initial_condition(x):

    return np.sin(np.pi * x)


# ==========================================
# 5. FINITE DIFFERENCE SOLVER
# ==========================================

def finite_difference():

    x = np.linspace(0, 1, GRID_SIZE)

    dx = x[1] - x[0]

    # Stability condition for explicit heat equation
    dt_limit = 0.8 * dx**2 / (2 * ALPHA)

    temperature = initial_condition(x)

    # Boundary conditions
    temperature[0] = 0
    temperature[-1] = 0

    saved = {}

    current_time = 0.0

    for target_time in TIMES:

        interval = target_time - current_time

        steps = max(
            1,
            int(np.ceil(interval / dt_limit))
        )

        dt = interval / steps

        for _ in range(steps):

            new_temperature = temperature.copy()

            new_temperature[1:-1] = (
                temperature[1:-1]
                + ALPHA * dt / dx**2
                * (
                    temperature[2:]
                    - 2 * temperature[1:-1]
                    + temperature[:-2]
                )
            )

            temperature = new_temperature

        current_time = target_time

        saved[target_time] = temperature.copy()

    return x, saved


# ==========================================
# 6. PINN PREDICTION
# ==========================================

def pinn_prediction(model, lb, ub, x, times):

    predictions = {}

    for t in times:

        points = np.column_stack((
            x,
            np.full_like(x, Y_VALUE),
            np.full_like(x, Z_VALUE),
            np.full_like(x, t)
        ))

        points = torch.tensor(
            points,
            dtype=torch.float32,
            device=DEVICE
        )

        # Apply training input normalization
        points = 2.0 * (
            (points - lb) / (ub - lb)
        ) - 1.0

        with torch.no_grad():

            output = model(points)

        if output.numel() != len(x):
            raise ValueError(
                "PINN must produce one prediction per grid point."
            )

        predictions[t] = (
            output.reshape(-1)
            .cpu()
            .numpy()
        )

    return predictions


# ==========================================
# 7. MAIN BENCHMARK
# ==========================================

def main():

    print("\n======================================")
    print(" AEROTWIN FD vs PINN BENCHMARK")
    print("======================================")

    # Load trained model
    print("\nLoading trained PINN...")

    model, lb, ub = load_pinn()

    print("PINN model loaded successfully.")

    # --------------------------------------
    # Finite Difference timing
    # --------------------------------------

    print("\nRunning Finite Difference solver...")

    finite_difference()

    fd_times = []

    for _ in range(REPEATS):

        start = time.perf_counter()

        fd_result = finite_difference()

        elapsed = time.perf_counter() - start

        fd_times.append(elapsed)

    x, fd_predictions = fd_result

    fd_runtime = float(np.median(fd_times))

    # --------------------------------------
    # PINN timing
    # --------------------------------------

    print("\nRunning PINN predictions...")

    # Warm-up
    pinn_prediction(model, lb, ub, x, TIMES)

    pinn_times = []

    for _ in range(REPEATS):

        start = time.perf_counter()

        pinn_predictions = pinn_prediction(
            model,
            lb,
            ub,
            x,
            TIMES
        )

        elapsed = time.perf_counter() - start

        pinn_times.append(elapsed)

    pinn_runtime = float(np.median(pinn_times))

    # --------------------------------------
    # Accuracy comparison
    # --------------------------------------

    errors = []

    for t in TIMES:

        difference = (
            fd_predictions[t] - pinn_predictions[t]
        )

        errors.extend(difference)

    errors = np.asarray(errors)

    mae = float(np.mean(np.abs(errors)))

    rmse = float(
        np.sqrt(np.mean(errors ** 2))
    )

    # --------------------------------------
    # Speed comparison
    # --------------------------------------

    speed_ratio = (
        fd_runtime / pinn_runtime
        if pinn_runtime > 0
        else float("inf")
    )

    # --------------------------------------
    # Results
    # --------------------------------------

    results = f"""
========================================
       AEROTWIN BENCHMARK RESULTS
========================================

Comparison:
Finite Difference vs Trained PINN

Configuration:
----------------------------------------
Grid size             : {GRID_SIZE}
Time levels           : {len(TIMES)}
Evaluation points     : {GRID_SIZE * len(TIMES)}
Diffusion coefficient : {ALPHA}
Y coordinate          : {Y_VALUE}
Z coordinate          : {Z_VALUE}
Device                : {DEVICE}
Repetitions           : {REPEATS}

Evaluation times:
{TIMES}

Execution Time:
----------------------------------------
Finite Difference    : {fd_runtime:.8f} seconds
PINN Inference       : {pinn_runtime:.8f} seconds

FD / PINN Ratio      : {speed_ratio:.4f}

Prediction Comparison:
----------------------------------------
MAE                  : {mae:.8f}
RMSE                 : {rmse:.8f}

Note:
PINN timing measures inference only.
It does not include model training.

========================================
"""

    print(results)

    # Save results
    RESULT_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        RESULT_PATH,
        "w",
        encoding="utf-8"
    ) as file:

        file.write(results)

    print("Benchmark completed successfully.")

    print(f"Results saved at:\n{RESULT_PATH}")


# ==========================================
# 8. PROGRAM ENTRY POINT
# ==========================================

if __name__ == "__main__":

    main()
