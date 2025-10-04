from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import events

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Event Management System",
    description="API for managing events and attendee registrations",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(events.router)

@app.get("/")
async def root():
    return {"message": "Event Management System API", "docs": "/docs"}