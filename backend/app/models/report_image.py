from sqlalchemy import Column, ForeignKey, Integer, String
from ..database import Base


class ReportImage(Base):
    __tablename__ = "report_images"
    id = Column(Integer, primary_key=True)
    report_id = Column(ForeignKey("reports.id"), nullable=False, index=True)
    storage_path = Column(String(255), nullable=False)
    mime_type = Column(String(30), nullable=False)
    size_bytes = Column(Integer, nullable=False)

    @property
    def url(self):
        return f"/uploads/{self.storage_path}"
