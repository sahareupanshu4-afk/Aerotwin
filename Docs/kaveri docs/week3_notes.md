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


## December 27 - Week 3 Day 3: API Verification

### Work Completed

- Checked and merged the latest main branch into the kaveri branch.
- Verified the existing GET `/timeseries` endpoint.
- Verified the POST `/inverse-results` endpoint for saving estimated alpha and loss.
- Tested both endpoints locally using Swagger UI.
- Checked the hosted AeroTwin API on Render.
- Verified the hosted time-series endpoint.
- Verified the hosted inverse results endpoint.
- Confirmed that the hosted health check was accessible.

### Testing Results

- Automated backend tests: 4 passed.
- Local GET `/timeseries`: HTTP 200.
- Local POST `/inverse-results`: HTTP 200.
- Hosted GET `/timeseries`: HTTP 200.
- Hosted POST `/inverse-results`: HTTP 200.

### Sample API Test

The inverse results endpoint was tested with:
- Run name: `hosted-day3-test`
- Estimated alpha: 0.968
- Loss: 0.001

The result was successfully saved in the hosted database.

Note: These alpha and loss values were sample API test inputs, not new scientific training results.

### Result

Both the time-series prediction endpoint and inverse results storage endpoint were verified locally and on the hosted API.

All four automated backend tests passed successfully.

### Next Steps

- Coordinate with Safura for frontend integration of the time-series endpoint.
- Continue backend validation.
- Prepare for the Mid Review.

## December 28 - Week 3 Day 4: Dockerized Backend

### Work Completed

- Added a GET `/inverse-results` endpoint to retrieve saved inverse problem results.
- Created a Dockerfile in the project root.
- Configured Docker with Python 3.11 and CPU-based PyTorch.
- Included the FastAPI backend and trained PINN model (`Pinn/pinn.pt`) in the Docker image.
- Built the Docker image named `aerotwin-backend`.
- Started the container named `aerotwin-api`.
- Connected the SQLite database using a Docker volume to preserve saved results.

### Docker Testing Results

- Docker image build: Successful.
- Docker container startup: Successful.
- GET `/health`: HTTP 200.
- POST `/predict`: HTTP 200.
- GET `/inverse-results`: HTTP 200.
- Confirmed that the trained PINN model loaded and generated predictions inside Docker.
- Confirmed that previously saved inverse results were retrieved successfully from the SQLite database.

### Sample Prediction

Input:
- x = 0.5
- y = 0.1
- z = 1.0
- t = 0.5

Predicted temperature: 0.6077615022659302

### Inverse Results Verification

Successfully retrieved two previously saved records:

- `week3-day3-test`: estimated alpha = 0.968, loss = 0.001.
- `week3-inverse-test`: estimated alpha = 1.0, loss = 0.01.

These are previously saved API test records, not new scientific training results.

### Result

The AeroTwin backend was successfully containerized using Docker. The API, trained PINN prediction and saved inverse-result retrieval were verified inside the running Docker container.

### What I Learned

- Creating and configuring a Dockerfile.
- Building Docker images and running containers.
- Running a FastAPI application inside Docker.
- Including a trained PyTorch model in a Docker image.
- Using Docker volumes to preserve SQLite database data.
- Testing API endpoints inside a container.

### Next Steps

- Complete remaining backend integration and validation.
- Coordinate with the team for final project integration.
- Document and test the final Docker setup.
## Day 5 – December 29, 2026

### Tasks Completed

1. Rebuilt the AeroTwin backend Docker image successfully.
2. Verified that the trained PINN model (`Pinn/pinn.pt`) was included in the Docker image.
3. Started the backend container and tested the local API.
4. Verified the `/health` endpoint returned `healthy`.
5. Tested the `/predict` endpoint using sample input and received a temperature prediction.
6. Verified that the `/inverse-results` endpoint returned saved inverse results from the local database.
7. Checked the hosted Render API:
   - `/health` – HTTP 200 OK.
   - `/inverse-results` – HTTP 200 OK.
   - `/predict` – Successfully returned a temperature prediction.

### Prediction Verification

Sample input: `[0.5, 0.1, 1.0, 0.5]`

Hosted prediction: `0.6077614426612854`

### Outcome

Successfully verified Docker build, local API functionality, PINN prediction, inverse-results retrieval, and hosted Render API endpoints.
