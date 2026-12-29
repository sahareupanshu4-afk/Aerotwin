Inverse Problem: Learning Alpha from Sensor Data
1. What I did

I made the thermal diffusivity (alpha) a value the PINN learns. The network starts with a wrong guess for alpha and learns it, together with its weights, from four things:

the heat equation (physics loss, now using the learnable alpha)
the initial condition
the boundary condition
Kaveri's sensor data (data/sensor_data.csv): 1000 readings (50 positions x 20 times) with columns x, t and temperature

The sensor data was made from the exact solution T = 100 * exp(-alpha * pi^2 * t) * sin(pi * x) with Gaussian noise (standard deviation 0.5). The true alpha is 1.0. The temperature is divided by 100 before training so that the values are near 1. Alpha is stored as log_alpha (alpha = exp(log_alpha)) so it always stays positive.

Code: Pinn/inverse.py (one run), Pinn/inverse_experiment.py (18 runs), Pinn/inverse_bias_test.py (bias test).

2. First result (one run, 5000 steps, data weight 1)
Step	Alpha	Physics loss	Data loss
1	0.5000	5.60e-03	9.18e-02
1000	0.6970	7.14e-04	1.02e-03
3000	0.9404	9.71e-05	5.82e-05
5000	0.9685	1.33e-04	3.33e-05

Estimated alpha: 0.968. True alpha: 1.0. Relative error: 3.2%.

Alpha barely changed in the first 500 steps and then moved toward 1.0.
The data loss ended near the noise level (0.005 squared = 2.5e-05), so the network fits the data about as well as the noise allows.
Alpha was still rising at step 5000.
3. Experiment: seeds, noise levels and starting guesses (data weight 1)

I repeated the inverse problem 18 times: 3 random seeds, 3 noise levels (standard deviation 0.5, 2.0 and 5.0 on a peak temperature of 100) and 2 starting guesses for alpha (0.5 and 2.0). Each run used 5000 steps and freshly generated sensor data.

Noise	Start guess	Mean alpha	Std	Error of the mean
0.5	0.5	0.9740	0.0081	2.6%
0.5	2.0	0.9895	0.0040	1.0%
2.0	0.5	0.9704	0.0120	3.0%
2.0	2.0	0.9872	0.0045	1.3%
5.0	0.5	0.9686	0.0239	3.1%
5.0	2.0	0.9825	0.0164	1.7%
All 18 runs ended between 0.945 and 0.997 (largest error 5.5%). The average absolute error over the 18 runs was 2.1%.
Both starting guesses moved toward 1.0, so the method does not depend much on a good starting value.
Higher noise made the results more spread out.
All 18 estimates were below 1.0, so there was a small one-sided bias.
4. Why is alpha slightly below 1.0? (bias test)

I tested five setups on the same sensor data (noise 0.5), with 3 seeds each:

Config	What changed	Mean alpha	Std	Error of the mean
baseline	5000 steps, data weight 1	0.9740	0.0081	-2.6%
longer	15000 steps	0.9822	0.0079	-1.8%
data x10	data loss weight 10	0.9955	0.0007	-0.4%
more pts	3000 physics points per step	0.9712	0.0091	-2.9%
start 1.0	start at the true alpha	0.9784	0.0112	-2.2%
A data weight of 10 gave the best result: all three seeds ended between 0.995 and 0.996.
Starting at exactly 1.0 still ended below 1.0, so the bias does not come from the starting guess.
Longer training helped a little (-1.8% against -2.6%), but the gap is about one standard deviation, so I cannot say it is real with 3 seeds.
More physics points did not help.
A possible explanation is that with weight 1 the physics loss and the data loss compete, and alpha absorbs part of the physics mismatch. I did not test this directly.
5. Data weight 10 against data weight 1 (18 runs each)

I repeated the 18-run experiment with the data loss weight set to 10.

Noise	Start guess	Mean alpha	Std	Error of the mean
0.5	0.5	0.9955	0.0007	0.4%
0.5	2.0	0.9986	0.0035	0.1%
2.0	0.5	0.9877	0.0108	1.2%
2.0	2.0	0.9927	0.0064	0.7%
5.0	0.5	0.9799	0.0357	2.0%
5.0	2.0	0.9832	0.0293	1.7%

Mean absolute error of the single runs (true alpha = 1.0):

Noise	Weight 1	Weight 10
0.5 (our sensor file)	1.82%	0.34%
2.0	2.12%	0.98%
5.0	2.44%	2.90%
All 18 runs	2.13%	1.41%
At noise 0.5, weight 10 reduced the error from 1.8% to 0.3% and was better in all 6 runs. Overall it was better in 14 of 18 runs.
With weight 1 all 18 estimates were below 1.0. With weight 10, 4 of 18 are above 1.0, so the one-sided bias is mostly gone.
At noise 5.0, weight 10 was not better (2.9% against 2.4%) and the spread between seeds was larger. This suggests that a high data weight makes the network follow the noise. I did not test this directly.
The hardest case was the same in both: noise 5.0, start 0.5, seed 2 (5.5% with weight 1 and 5.3% with weight 10).
6. Decision

The default data weight in Pinn/inverse.py is 10. It gave the most accurate alpha for the noise level of our sensor file (0.5). I chose it after testing two values (1 and 10), so I do not claim it is the best possible weight. It can be changed with the fourth argument of the command:

python Pinn/inverse.py 5000 data/sensor_data.csv 1.0        (weight 10)
python Pinn/inverse.py 5000 data/sensor_data.csv 1.0 1      (weight 1)
7. Limits
Only 3 seeds per setting, so the standard deviations are rough.
Only two data weights (1 and 10). I chose weight 10 after seeing the results.
One test problem (a simple 1D solution), one true alpha, one network size (64 x 4) and 5000 steps. The data comes from the exact solution with Gaussian noise.
For very noisy data a smaller weight may work better. I have not tested it.
8. Next
Try a weight that depends on the noise level (for example 3) and compare.
Use the learned alpha in the dashboard (Kaveri's endpoint saves it, Safura's panel shows it).
Compare with Ganeswara's classical curve-fit estimate of alpha.