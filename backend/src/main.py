from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.routers.training import router as training_router

app = FastAPI(title="Neural Playground API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(training_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
