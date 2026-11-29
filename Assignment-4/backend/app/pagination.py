from fastapi import Query
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session
from .schemas import Page

class PageParams:
    def __init__(
        self,
        page: int = Query(1, ge=1, description="Page number, starting from 1"),
        size: int = Query(10, ge=1, le=100, description="Items per page (1-100)"),
    ) -> None:
        self.page = page
        self.size = size

def paginate(db: Session, query: Select, params: PageParams) -> Page:
    total = db.scalar(select(func.count()).select_from(query.order_by(None).subquery()))
    items = db.scalars(query.offset((params.page - 1) * params.size).limit(params.size)).all()
    return Page.build(items=list(items), total=total or 0, page=params.page, size=params.size)
