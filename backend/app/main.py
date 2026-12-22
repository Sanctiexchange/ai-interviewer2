import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from .routers import admin, interviews

load_dotenv()

app = FastAPI(
    title="AI Interview and Assessment Platform",
    version="0.1.0",
    description="Text-first interview MVP with modular AI assessment.",
)

origins = [value.strip() for value in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin.router)
app.include_router(interviews.router)


@app.get("/health")
def health():
    return {"status": "ok"}
