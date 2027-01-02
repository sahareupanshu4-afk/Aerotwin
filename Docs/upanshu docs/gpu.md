# GPU support and timing

## What I changed
`Pinn/train.py` and `Pinn/inverse.py` use the GPU (cuda) when one is available
and the CPU otherwise. The network, the sensor data and alpha are moved to the
device, and `conditions.py` creates the random points on the model's device.
The weights are saved from the CPU, so `pinn.pt` loads on any computer.

## Check that nothing broke
On the CPU the new code gives exactly the same results as before (same losses
at every step, relative error 4.97e-03).

## Timing: train.py, 5000 steps, 64 x 4 network
| Device | Training time | Relative error | Final total loss |
|---|---|---|---|
| CPU (my laptop) | 72 s | 4.97e-03 | 2.07e-05 |
| GPU (Google Colab, Tesla T4) | 104 s | 2.63e-03 | 1.46e-05 |

## Inverse problem on the GPU (data weight 10, sensor_data.csv)
Estimated alpha 0.9899 (true 1.0, relative error 1.0%), in about 1 minute.

## What I found
- For this small network and 1000 points per step, the GPU was slower than my
  laptop (104 s against 72 s). A likely reason is that the work per step is
  small, so the cost of launching many small GPU operations (and the one-time
  CUDA start-up) is larger than the gain. I did not test this directly.
- The accuracy is similar on both devices (both under 0.5%). The difference
  between 2.63e-03 and 4.97e-03 is not meaningful: it is one run each, and the
  random points differ between CPU and GPU.

## Limits
- One run per device. Colab timing can vary with the load on the shared GPU.
- I did not time the inverse problem on my laptop with the same command, so I
  cannot compare it fairly.

## Next
A GPU should help when the problem is bigger (many more collocation points per
step, a larger network, a full 3D blade mesh). I will test this by timing
training with 1000, 10000 and 100000 points per step on both devices.

## Scaling benchmark (same machine: Google Colab CPU vs Tesla T4)

Ran `python Pinn/gpu_benchmark.py` (50 timed steps per setting, 3 warm-up
steps, `torch.cuda.synchronize()`) on Google Colab so CPU and GPU were timed
on the same machine (`64 x 4` network, Adam `lr = 1e-3`).

| Points per step | Colab CPU (ms/step) | Tesla T4 GPU (ms/step) | Speed-up (`cpu / cuda`) |
|---:|---:|---:|---:|
| 1,000 | 58.1 | 22.4 | 2.6x |
| 10,000 | 468.8 | 23.0 | 20.4x |
| 100,000 | 4,850.7 | 161.9 | 30.0x |

A quick 10-step sanity check on the same Colab session showed the same trend
(`2.3x`, `19.6x`, `29.9x`).

### What I found
- **Why GPU barely moved from 1,000 to 10,000 points (`22.4` -> `23.0 ms`):** at
  1,000 points the T4 is under-utilized and dominated by kernel-launch overhead,
  so increasing the batch 10x barely changed GPU time while CPU time jumped ~8x.
- **Why `train.py` (1,000 points) was faster on my laptop CPU than Colab T4
  earlier (`72 s` vs `104 s`):** my laptop's CPU (`12.9 ms/step` at 1,000 pts)
  is faster than Colab's shared CPU (`58.1 ms/step`) and also slightly faster
  than the T4's launch overhead at `n = 1,000` (`22.4 ms/step`).
- **Real GPU payoff:** at `10,000` and `100,000` points/step, the T4 reaches
  **20.4x** and **30.0x** over Colab's CPU (and even **~5.3x** and **~10.9x**
  faster than my earlier laptop CPU timings: `121.4` and `1,762.7 ms/step`).

### Limits
- One Colab session (shared GPU/CPU load can vary slightly between runs).
- Cross-machine comparison with my laptop CPU is only for context; the official
  speed-up ratios (`2.6x`, `20.4x`, `30.0x`) come strictly from the same Colab run.