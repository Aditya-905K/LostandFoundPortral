from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ReportIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    report_type: Literal["LOST", "FOUND"]
    category_id: int
    title: str = Field(min_length=3, max_length=120)
    description: str = Field(min_length=10, max_length=2000)
    event_date: date
    location_text: str = Field(min_length=2, max_length=200)

    @field_validator("event_date")
    @classmethod
    def not_future(cls, v):
        if v > date.today():
            raise ValueError("event_date cannot be in the future")
        return v


class StatusIn(BaseModel):
    status: Literal["OPEN", "CLOSED"]


class ImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    url: str
    mime_type: str
    size_bytes: int


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    category_id: int
    report_type: str
    title: str
    description: str
    event_date: date
    location_text: str
    status: str
    created_at: datetime
    images: list[ImageOut] = []


class MatchOut(BaseModel):
    report: ReportOut
    score: int
    reasons: dict[str, int]
