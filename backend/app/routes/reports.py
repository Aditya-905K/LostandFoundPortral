from datetime import date
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Category, Report, ReportImage, User
from ..schemas.category import CategoryOut
from ..schemas.report import ImageOut, MatchOut, ReportIn, ReportOut, StatusIn
from ..services import matching, media
from .auth import current_user, is_staff

router = APIRouter(tags=["reports"])


def get_report(report_id: int, db: Session = Depends(get_db)) -> Report:
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(404, "Report not found")
    return report


def require_owner(report: Report, user: User):
    if report.user_id != user.id and not is_staff(user):
        raise HTTPException(403, "Not allowed")


@router.get("/categories", response_model=list[CategoryOut])
def categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.name).all()


@router.post("/reports", response_model=ReportOut, status_code=201)
def create_report(body: ReportIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not db.get(Category, body.category_id):
        raise HTTPException(422, "Unknown category")
    report = Report(user_id=user.id, **body.model_dump())
    db.add(report)
    db.commit()
    return report


@router.get("/reports", response_model=list[ReportOut])
def list_reports(
    type: Literal["LOST", "FOUND"] | None = None,
    status: Literal["OPEN", "CLOSED"] | None = None,
    category: int | None = None,
    location: str | None = None,
    from_date: date | None = Query(None, alias="from"),
    to_date: date | None = Query(None, alias="to"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Report)
    if type:
        q = q.filter(Report.report_type == type)
    if status:
        q = q.filter(Report.status == status)
    if category:
        q = q.filter(Report.category_id == category)
    if location:
        q = q.filter(Report.location_text.icontains(location, autoescape=True))
    if from_date:
        q = q.filter(Report.event_date >= from_date)
    if to_date:
        q = q.filter(Report.event_date <= to_date)
    return q.order_by(Report.id.desc()).offset((page - 1) * limit).limit(limit).all()


@router.get("/reports/{report_id}", response_model=ReportOut)
def report_details(report: Report = Depends(get_report)):
    return report


@router.patch("/reports/{report_id}/status", response_model=ReportOut)
def set_status(body: StatusIn, report: Report = Depends(get_report),
               user: User = Depends(current_user), db: Session = Depends(get_db)):
    require_owner(report, user)
    report.status = body.status
    db.commit()
    return report


@router.post("/reports/{report_id}/images", response_model=ImageOut, status_code=201)
def add_image(file: UploadFile, report: Report = Depends(get_report),
              user: User = Depends(current_user), db: Session = Depends(get_db)):
    require_owner(report, user)
    if len(report.images) >= 5:
        raise HTTPException(400, "Maximum 5 images per report")
    image = ReportImage(report_id=report.id, **media.save_image(file))
    db.add(image)
    db.commit()
    return image


@router.get("/reports/{report_id}/matches", response_model=list[MatchOut])
def matches(report: Report = Depends(get_report), db: Session = Depends(get_db)):
    opposite = "FOUND" if report.report_type == "LOST" else "LOST"
    candidates = db.query(Report).filter_by(report_type=opposite, status="OPEN").all()
    return matching.find_matches(report, candidates)
