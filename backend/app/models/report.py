from sqlalchemy import Column, Date, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import relationship
from ..database import Base


class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True)
    user_id = Column(ForeignKey("users.id"), nullable=False, index=True)
    category_id = Column(ForeignKey("categories.id"), nullable=False, index=True)
    report_type = Column(String(5), nullable=False, index=True)  # LOST | FOUND
    title = Column(String(120), nullable=False)
    description = Column(Text, nullable=False)
    event_date = Column(Date, nullable=False)
    location_text = Column(String(200), nullable=False)
    status = Column(String(10), nullable=False, default="OPEN", index=True)  # OPEN | CLOSED
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    images = relationship("ReportImage", cascade="all, delete-orphan")
    claims = relationship("Claim", cascade="all, delete-orphan", back_populates="report")
