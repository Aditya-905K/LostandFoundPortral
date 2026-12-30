from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import relationship
from ..database import Base


class Claim(Base):
    __tablename__ = "claims"
    __table_args__ = (UniqueConstraint("report_id", "claimant_id"),)
    id = Column(Integer, primary_key=True)
    report_id = Column(ForeignKey("reports.id"), nullable=False, index=True)
    claimant_id = Column(ForeignKey("users.id"), nullable=False)
    details = Column(Text, nullable=False)
    status = Column(String(10), nullable=False, default="PENDING")  # PENDING | APPROVED | REJECTED
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    report = relationship("Report", back_populates="claims")
