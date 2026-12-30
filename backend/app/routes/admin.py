from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Category, Claim, Report, User
from ..schemas.category import CategoryIn, CategoryOut
from ..schemas.claim import ClaimOut
from ..schemas.user import UserOut
from ..services import media
from .auth import current_user, is_staff
from .reports import get_report


def staff(user: User = Depends(current_user)) -> User:
    if not is_staff(user):
        raise HTTPException(403, "Staff only")
    return user


def admin_only(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admin only")
    return user


class RoleIn(BaseModel):
    role: Literal["user", "moderator", "admin"]


router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(staff)])


@router.delete("/reports/{report_id}", status_code=204)
def remove_report(report: Report = Depends(get_report), db: Session = Depends(get_db)):
    files = [image.storage_path for image in report.images]
    db.delete(report)
    db.commit()
    for name in files:
        media.delete_image(name)


@router.get("/claims", response_model=list[ClaimOut])
def pending_claims(db: Session = Depends(get_db)):
    return db.query(Claim).filter_by(status="PENDING").order_by(Claim.id).all()


@router.post("/categories", response_model=CategoryOut, status_code=201)
def add_category(body: CategoryIn, db: Session = Depends(get_db)):
    category = Category(name=body.name.strip())
    db.add(category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Category already exists")
    return category


@router.patch("/users/{user_id}/role", response_model=UserOut)
def set_role(user_id: int, body: RoleIn, admin: User = Depends(admin_only), db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")
    if user.id == admin.id:
        raise HTTPException(400, "You cannot change your own role")
    user.role = body.role
    db.commit()
    return user
