"""Why are the alpha estimates slightly below the true value (1.0)?

We compare a few possible causes on the same sensor data (noise 0.5, as in the CSV):
  baseline  : 5000 steps, data weight 1, start 0.5   (what we ran before)
  longer    : 15000 steps                            -> was the training too short?
  data x10  : data loss weight 10                    -> do the sensors need more weight?
  more pts  : 3000 physics points per step           -> do we need more collocation points?
  start 1.0 : start exactly at the true alpha        -> does alpha drift below 1.0 on its own?
Usage:  python Pinn/inverse_bias_test.py 0.06      (quick test, steps x 0.06)
        python Pinn/inverse_bias_test.py           (full run, 3 seeds)
        python Pinn/inverse_bias_test.py 1 2       (full run, only 2 seeds)
"""
import sys
import time
from pathlib import Path

import pandas as pd

from inverse import train
from inverse_experiment import TRUE_ALPHA, make_data

NOISE = 0.5
# name: (steps, start guess, physics points per step, data loss weight)
CONFIGS = {
    "baseline": (5000, 0.5, 1000, 1.0),
    "longer": (15000, 0.5, 1000, 1.0),
    "data x10": (5000, 0.5, 1000, 10.0),
    "more pts": (5000, 0.5, 3000, 1.0),
    "start 1.0": (5000, 1.0, 1000, 1.0),
}
here = Path(__file__).parent


if __name__ == "__main__":
    scale = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    seeds = list(range(int(sys.argv[2]) if len(sys.argv) > 2 else 3))
    rows, start, total = [], time.time(), len(CONFIGS) * len(seeds)
    for name, (steps, guess, n, w) in CONFIGS.items():
        for seed in seeds:
            _, alpha, _ = train(steps=max(1, int(steps * scale)), alpha_guess=guess, n=n,
                                w_data=w, data=make_data(NOISE, seed), seed=seed, verbose=False)
            rows.append({"config": name, "seed": seed, "alpha": alpha,
                         "error_%": 100 * (alpha - TRUE_ALPHA) / TRUE_ALPHA})
            print(f"run {len(rows):2d}/{total} | {name:9s} | seed {seed} | alpha {alpha:.4f} "
                  f"| error {rows[-1]['error_%']:+.1f}% | {time.time() - start:.0f}s elapsed")

    df = pd.DataFrame(rows)
    df.to_csv(here / "inverse_bias_test.csv", index=False)
    summary = df.groupby("config", sort=False).agg(
        mean_alpha=("alpha", "mean"), std=("alpha", "std"), mean_error_pct=("error_%", "mean"))
    print("\nSummary over seeds (true alpha = 1.0, error sign: minus = below the true value):")
    print(summary.round(4).to_string())
    print("\nSaved Pinn/inverse_bias_test.csv")
