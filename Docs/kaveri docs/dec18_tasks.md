# December 18 – Week 2, Day 2 Tasks

## Collocation Point Generator

Created `data/collocation.py` to generate random collocation points for the AeroTwin project.

### Coordinate Boundaries
- X: 0 to 1
- Y: 0 to 0.2
- Z: 0 to 2
- Time: 0 to 1

### Implementation
- Used NumPy to generate random values.
- Generated 1,000 collocation points.
- Stored the values in a four-column array containing x, y, z and t.

### Testing
- Successfully executed the Python program.
- Verified that the generated array has a shape of (1000, 4).
- Checked that all generated values are within the specified ranges.

### Result
The collocation point generator is working successfully and generates random points within the defined coordinate and time boundaries.