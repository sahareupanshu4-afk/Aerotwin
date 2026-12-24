# AeroTwin - Week 3 Work Notes

## December 23-24 - Sensor Data and Inverse Results API

### Work Completed

- Updated the sensor data generator.
- Generated 1,000 sensor readings.
- Standardized the CSV columns to x, t and temperature.
- Set true thermal diffusivity (alpha) to 1.0.
- Used peak temperature = 100 and noise standard deviation = 0.5.
- Added an InverseResult table to the SQLite database.
- Created a POST `/inverse-results` endpoint to save estimated alpha and loss.
- Updated the Backend README.
- Added `*.db` to `.gitignore`.
- Updated API documentation and sensor data format notes.

### Sensor Data Details

- File: `data/sensor_data.csv`
- Columns: x, t, temperature
- Number of rows: 1,000
- x and t: Normalized values from 0 to 1
- Temperature: Project temperature units
- True alpha: 1.0
- Peak temperature: 100
- Noise standard deviation: 0.5
- Random seed: 42

### Testing

- Successfully tested the inverse results endpoint using Swagger UI.
- Confirmed that inverse results were saved in the database.
- Ran existing API tests successfully: 3 passed.

### What I Learned

- Generating sensor data using NumPy and Pandas.
- Working with SQLite and SQLAlchemy.
- Creating and testing FastAPI endpoints.
- Validating API request data.
- Managing documentation and Git branches.

### Next Steps

- Support inverse PINN training integration.
- Check estimated alpha against the true value.
- Verify the recovered alpha using the updated sensor CSV.
- Continue testing the inverse results API.

## December 24 - Time-Series API

### Work Completed

- Merged the latest main branch into the kaveri branch.
- Standardized sensor CSV columns to x, t and temperature.
- Updated the sensor data generator.
- Created a GET `/timeseries` endpoint.
- Added support for fixed spatial coordinates (x, y, z).
- Generated evenly spaced time values between 0 and 1.
- Used the trained PINN model to predict temperatures over time.
- Added an automated test for the time-series endpoint.
- Updated API documentation.

### Testing

- Tested GET `/timeseries` using Swagger UI.
- Successfully received 21 time points and 21 temperature predictions.
- Ran automated tests successfully: 4 passed.

### Result

The time-series endpoint successfully returns temperature predictions at a fixed spatial point over multiple time values.

### Next Steps

- Coordinate with Safura to connect the endpoint to the frontend chart.
- Continue API testing and prepare for the Mid Review.