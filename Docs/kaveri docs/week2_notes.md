# AeroTwin – Week 2 Work Notes

## December 18 – Collocation Point Generator

**Task:** Create a collocation point generator in `data/collocation.py`.

**Work completed:**
- Used NumPy to generate random collocation points.
- Generated 1,000 points containing x, y, z and t values.
- Used the blade mesh boundaries:
  - X: 0 to 1
  - Y: 0 to 0.2
  - Z: 0 to 2
  - Time: 0 to 1

**Testing:**
- Successfully executed the Python program.
- Verified the output shape as (1000, 4).
- Checked that all generated values were within the specified ranges.

**Result:** Collocation point generation and boundary verification completed successfully.