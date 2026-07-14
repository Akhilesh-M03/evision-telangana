import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from backend.main import app
from backend.database.session import get_session


# Setup in-memory sqlite database for testing
engine = create_engine(
    "sqlite://", 
    connect_args={"check_same_thread": False}, 
    poolclass=StaticPool
)


@pytest.fixture(name="session")
def session_fixture():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    SQLModel.metadata.drop_all(engine)


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session
        
    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


def test_get_predictions_latest_empty(client: TestClient):
    """Test getting latest predictions when db is empty."""
    response = client.get("/api/v1/predictions/latest")
    assert response.status_code == 200
    assert response.json() == []


def test_post_predictions_no_model(client: TestClient):
    """Test generating predictions when no model exists returns 503."""
    response = client.post("/api/v1/predictions/")
    
    # It might return 503 or 400 depending on whether dataset exists,
    # but based on the code, if model doesn't exist, it throws 503.
    # We didn't create a mock model, so it should be 503 or 400.
    # Either way it should not be 200/201.
    assert response.status_code in (503, 400)
    
    if response.status_code == 503:
        assert "Model not trained" in response.json()["detail"]


def test_get_prediction_by_district_not_found(client: TestClient):
    """Test fetching a district that doesn't have predictions."""
    response = client.get("/api/v1/predictions/NonExistentDistrict")
    assert response.status_code == 404
    assert "No predictions found" in response.json()["detail"]
