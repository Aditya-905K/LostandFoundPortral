from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Claim, Report, User
from ..schemas.claim import ClaimDecision, ClaimIn, ClaimOut
from .auth import current_user, is_staff
from .reports import get_report, require_owner

router = APIRouter(tags=["claims"])


@router.post("/reports/{report_id}/claims", response_model=ClaimOut, status_code=201)
def submit(body: ClaimIn, report: Report = Depends(get_report),
           user: User = Depends(current_user), db: Session = Depends(get_db)):
    if report.user_id == user.id:
        raise HTTPException(400, "You cannot claim your own report")
    if report.status != "OPEN":
        raise HTTPException(409, "Report is closed")
    claim = Claim(report_id=report.id, claimant_id=user.id, details=body.details)
    db.add(claim)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "You already claimed this report")
    return claim


@router.get("/reports/{report_id}/claims", response_model=list[ClaimOut])
def list_claims(report: Report = Depends(get_report), user: User = Depends(current_user)):
    require_owner(report, user)
    return report.claims


@router.patch("/claims/{claim_id}", response_model=ClaimOut)
def decide(claim_id: int, body: ClaimDecision,
           user: User = Depends(current_user), db: Session = Depends(get_db)):
    claim = db.get(Claim, claim_id)
    if not claim:
        raise HTTPException(404, "Claim not found")
    # lock the report so two approvals cannot happen at once (PostgreSQL)
    report = db.query(Report).filter_by(id=claim.report_id).with_for_update().one()
    db.refresh(claim)
    if claim.claimant_id == user.id:
        raise HTTPException(403, "You cannot decide your own claim")
    if report.user_id != user.id and not is_staff(user):
        raise HTTPException(403, "Not allowed")
    if claim.status != "PENDING" or (body.status == "APPROVED" and report.status != "OPEN"):
        raise HTTPException(409, "This claim can no longer be changed")
    claim.status = body.status
    if body.status == "APPROVED":
        report.status = "CLOSED"
        for other in report.claims:
            if other.id != claim.id and other.status == "PENDING":
                other.status = "REJECTED"
    db.commit()
    return claim
