import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import Base, SessionLocal, engine
from .models import Category
from .routes import admin, auth, claims, reports
from .services.media import UPLOAD_DIR

DEFAULT_CATEGORIES = ["Electronics", "Documents", "Bags", "Keys", "Clothing", "Other"]


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if not db.query(Category).first():
            db.add_all(Category(name=n) for n in DEFAULT_CATEGORIES)
            db.commit()
    yield


app = FastAPI(title="Lost and Found API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")],
    allow_methods=["*"],
    allow_headers=["*"],
)
for module in (auth, reports, claims, admin):
    app.include_router(module.router, prefix="/api")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
