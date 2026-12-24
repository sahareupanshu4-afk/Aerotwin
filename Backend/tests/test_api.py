
from fastapi.testclient import TestClient
from api import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_batch_prediction():
    response = client.post(
        "/predict",
        json={
            "points": [
                [0.1, 0.05, 0.5, 0.2],
                [0.3, 0.10, 1.0, 0.4]
            ]
        }
    )

    assert response.status_code == 200
    assert "temperatures" in response.json()
    assert len(response.json()["temperatures"]) == 2


def test_invalid_point():
    response = client.post(
        "/predict",
        json={
            "points": [
                [0.1, 0.05, 0.5]
            ]
        }
    )

    assert response.status_code == 400
def test_temperature_timeseries():
    response = client.get(
        "/timeseries",
        params={
            "x": 0.5,
            "y": 0.5,
            "z": 0.5,
            "steps": 21
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["point"] == {
        "x": 0.5,
        "y": 0.5,
        "z": 0.5
    }

    assert len(data["times"]) == 21
    assert len(data["temperatures"]) == 21

    assert data["times"][0] == 0
    assert data["times"][-1] == 1

    assert all(
        0 <= t <= 1 for t in data["times"]
    )