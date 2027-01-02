
FROM python:3.11-slim

WORKDIR /app

# Install PyTorch CPU version
RUN pip install --no-cache-dir torch==2.15.0+cpu \
    --index-url https://download.pytorch.org/whl/cpu

# Install project dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend and trained PINN model
COPY Backend ./Backend
COPY Pinn ./Pinn

# Create database directory
RUN mkdir -p /app/Backend/database

ENV PYTHONPATH=/app/Backend:/app
ENV DDE_BACKEND=pytorch

EXPOSE 8000

CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000", "--app-dir", "Backend"]
