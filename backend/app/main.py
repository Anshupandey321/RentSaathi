
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routers import properties, auth, uploads

app = FastAPI(
    title="RentSaathi API",
    description="Room Rental and Tenant Management Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Routers
app.include_router(properties.router)
app.include_router(auth.router)
app.include_router(uploads.router)

# Serve uploaded images
app.mount(
    "/uploads/files",
    StaticFiles(directory="uploads"),
    name="uploaded_files"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to RentSaathi API",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "RentSaathi"
    }
