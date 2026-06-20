import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_submit_invalid_url():
    response = client.post(
        "/api/v1/submissions",
        json={"github_url": "https://notgithub.com/x/y", "email": "test@test.com"},
    )
    assert response.status_code == 422


def test_submit_invalid_email():
    response = client.post(
        "/api/v1/submissions",
        json={"github_url": "https://github.com/owner/repo", "email": "notanemail"},
    )
    assert response.status_code == 422
