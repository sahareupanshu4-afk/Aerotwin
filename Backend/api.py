
from fastapi import FastAPI

app = FastAPI(title="AeroTwin API")

@app.get("/health")
def health_check():
    return {"status": "healthy"}
