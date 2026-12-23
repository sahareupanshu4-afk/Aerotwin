# AeroTwin – Week 3 Work Notes

## December 23 – Sensor Data and Inverse Results API

**Work completed:**
- Updated the sensor data generator.
- Generated 1,000 sensor readings.
- Updated CSV columns to x, y, z, t and T.
- Used true alpha = 1.0, peak temperature = 100 and noise level = 0.5.
- Shared the updated sensor CSV with the team.
- Added an InverseResult table to the SQLite database.
- Created a POST `/inverse-results` endpoint to save estimated alpha and loss.
- Updated the Backend README.
- Added `*.db` to `.gitignore`.

**Testing:**
- Successfully tested the inverse results endpoint using Swagger UI.
- Confirmed that inverse results were saved in the database.
- Ran existing API tests successfully: 3 passed.

**Result:** Sensor data generation and inverse results storage API completed successfully.

## What I Learned
- Working with sensor data using Pandas and NumPy.
- Adding database tables using SQLAlchemy.
- Creating and testing FastAPI endpoints.
- Validating API request data.
- Managing project documentation using Git.

## Next Steps
- Support inverse PINN training integration.
- Check estimated alpha against the true value.
- Test and improve the inverse results API.