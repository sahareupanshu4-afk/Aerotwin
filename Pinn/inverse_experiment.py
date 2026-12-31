"""Inverse problem experiment: how reliable is the alpha estimate?

We repeat the inverse problem with different random seeds, noise levels and starting
guesses for alpha, and report the estimated alpha and its error for every run.
Sensor data is generated here with the same formula as data/generate_sensor_data.py:
    temperature = 100 * exp(-pi^2 * t) * sin(pi * x) + noise     (true alpha = 1.0)
Usage:  python Pinn/inverse_experiment.py 300         (quick test of the whole script)
        python Pinn/inverse_experiment.py             (full run, 5000 steps, data weight 1)
        python Pinn/inverse_experiment.py 5000 10     (full run with data loss weight 10)
"""
import sys
import time
from pathlib import Path

import pandas as pd
import torch

from inverse import T_SCALE, train

TRUE_ALPHA = 1.0
SEEDS = [0, 1, 2]
NOISES = [0.5, 2.0, 5.0]     # noise standard deviation, in the same units as the temperature (peak = 100)
GUESSES = [0.5, 2.0]         # starting guesses for alpha
here = Path(__file__).parent


def make_data(noise, seed):
    """Sensor readings (x, y, z, t, T) on a 50 x 20 grid, with Gaussian noise."""
    g = torch.Generator().manual_seed(seed)
    xs, ts = torch.linspace(0, 1, 50), torch.linspace(0, 1, 20)
    X, T_ = torch.meshgrid(xs, ts, indexing="ij")
    x, t = X.reshape(-1, 1), T_.reshape(-1, 1)
    clean = torch.sin(torch.pi * x) * torch.exp(-TRUE_ALPHA * torch.pi**2 * t)  # scaled by 1/100
    T = clean + (noise / T_SCALE) * torch.randn(clean.shape, generator=g)
    y, z = torch.rand(len(x), 1, generator=g), torch.rand(len(x), 1, generator=g)
    return x, y, z, t, T


if __name__ == "__main__":
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    w_data = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    out_name = "inverse_experiment.csv" if w_data == 1.0 else f"inverse_experiment_w{w_data:g}.csv"
    runs = [(s, n, a) for n in NOISES for a in GUESSES for s in SEEDS]
    rows, start = [], time.time()
    for i, (seed, noise, guess) in enumerate(runs, 1):
        _, alpha, _ = train(steps=steps, alpha_guess=guess, w_data=w_data,
                            data=make_data(noise, seed), seed=seed, verbose=False)
        err = abs(alpha - TRUE_ALPHA) / TRUE_ALPHA
        rows.append({"noise": noise, "start_guess": guess, "seed": seed, "w_data": w_data,
                     "alpha": alpha, "rel_error_%": 100 * err})
        print(f"run {i:2d}/{len(runs)} | noise {noise} | start {guess} | seed {seed} | "
              f"alpha {alpha:.4f} | error {100 * err:.1f}% | {time.time() - start:.0f}s elapsed")

    df = pd.DataFrame(rows)
    df.to_csv(here / out_name, index=False)
    summary = df.groupby(["noise", "start_guess"])["alpha"].agg(["mean", "std"])
    summary["mean_error_%"] = 100 * (summary["mean"] - TRUE_ALPHA).abs() / TRUE_ALPHA
    print("\nSummary over seeds (true alpha = 1.0):")
    print(summary.round(4).to_string())
    print(f"\nData loss weight: {w_data:g}. Saved Pinn/{out_name}")
