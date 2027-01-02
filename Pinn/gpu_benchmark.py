"""When does the GPU help? Time PINN training steps for different numbers of points.

For each number of collocation points per step (1000, 10000, 100000) we time a few
training steps on the CPU and, if there is one, on the GPU, and print milliseconds per
step and the speed-up. Compare CPU and GPU from the SAME run (same computer) to be fair.
Usage:  python Pinn/gpu_benchmark.py 10      (quick test, 10 timed steps per setting)
        python Pinn/gpu_benchmark.py         (50 timed steps per setting)
"""
import sys
import time
from pathlib import Path

import pandas as pd
import torch

from conditions import all_losses
from model import PINN

ALPHA = 0.1
SIZES = [1000, 10000, 100000]  # collocation points per training step
here = Path(__file__).parent


def ic_fn(x, y, z):
    return torch.sin(torch.pi * x)


def ms_per_step(device, n, steps):
    """Average time of one training step (physics + initial + boundary loss), in ms."""
    torch.manual_seed(0)
    model = PINN([0, 0, 0, 0], [1, 1, 1, 1], hidden=64, layers=4).to(device)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)

    def step():
        opt.zero_grad()
        sum(all_losses(model, ALPHA, ic_fn, n)).backward()
        opt.step()

    for _ in range(3):  # warm-up: CUDA start-up and memory allocation are not counted
        step()
    if device == "cuda":
        torch.cuda.synchronize()
    start = time.time()
    for _ in range(steps):
        step()
    if device == "cuda":
        torch.cuda.synchronize()  # wait for the GPU to finish before stopping the clock
    return 1000 * (time.time() - start) / steps


if __name__ == "__main__":
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 50
    devices = ["cpu"] + (["cuda"] if torch.cuda.is_available() else [])
    print(f"Devices: {devices} | {steps} timed steps per setting")
    if "cuda" in devices:
        print(f"GPU: {torch.cuda.get_device_name(0)}")

    rows = []
    for n in SIZES:
        row = {"points_per_step": n}
        for device in devices:
            try:
                row[f"{device}_ms"] = ms_per_step(device, n, steps)
            except RuntimeError as e:  # for example out of memory on a big setting
                row[f"{device}_ms"] = float("nan")
                print(f"  {device} failed for n={n}: {str(e)[:80]}")
            print(f"n = {n:6d} | {device:4s} | {row[f'{device}_ms']:9.1f} ms/step")
        if "cuda" in devices:
            row["speedup_x"] = row["cpu_ms"] / row["cuda_ms"]
        rows.append(row)

    df = pd.DataFrame(rows)
    df.to_csv(here / "gpu_benchmark.csv", index=False)
    print("\nSummary (speedup = CPU time / GPU time, above 1 means the GPU is faster):")
    print(df.round(1).to_string(index=False))
    print("\nSaved Pinn/gpu_benchmark.csv")