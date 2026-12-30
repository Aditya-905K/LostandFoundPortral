from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class ClaimIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    details: str = Field(min_length=10, max_length=1000)


class ClaimDecision(BaseModel):
    status: Literal["APPROVED", "REJECTED"]


class ClaimOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    report_id: int
    claimant_id: int
    details: str
    status: str
    created_at: datetime
