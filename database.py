import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# .env lives in the project root (two levels above backend/app)
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    pass


def get_db():
    """Give each request its own session and close it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
