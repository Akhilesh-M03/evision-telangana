from fastapi import FastAPI

from api.router import api_router
from core.settings import settings

from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database.initialization import initialize_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize the database on startup
    initialize_database()
    yield
    # Cleanup on shutdown can go here if needed

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["Root"])
async def root():
    return {
        "application": settings.app_name,
        "version": settings.app_version,
        "status": "running",
    }


app.include_router(api_router, prefix="/api/v1")
