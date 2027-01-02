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

Ran `python Pinn/gpu_benchmark.py` (or `10` if you used 10 steps) on Google
Colab so CPU and GPU were timed on the same machine, with warm-up steps and
`torch.cuda.synchronize()`.

| Points per step | CPU (ms/step) | GPU T4 (ms/step) | Speed-up (`cpu / cuda`) |
|---:|---:|---:|---:|
| 1,000 | <cpu_ms> | <cuda_ms> | <speedup_x>x |
| 10,000 | <cpu_ms> | <cuda_ms> | <speedup_x>x |
| 100,000 | <cpu_ms> | <cuda_ms> | <speedup_x>x |

### What I found
- At 1,000 points/step, <honest observation: e.g. GPU is slower/similar because launch overhead dominates>.
- At 10,000 and 100,000 points/step, <honest observation: e.g. GPU becomes Xx faster because parallel matrix ops dominate>.