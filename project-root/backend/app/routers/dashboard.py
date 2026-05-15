from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _=Depends(get_current_user)):
    by_status = dict(
        db.query(models.Article.status, func.count(models.Article.id))
        .group_by(models.Article.status).all()
    )
    return {
        "total_articles": db.query(func.count(models.Article.id)).scalar(),
        "published": by_status.get("published", 0),
        "pending_approval": by_status.get("pending_approval", 0),
        "draft": by_status.get("draft", 0),
        "approved": by_status.get("approved", 0),
        "rejected": by_status.get("rejected", 0),
        "archived": by_status.get("archived", 0),
        "total_users": db.query(func.count(models.User.id)).scalar(),
        "total_categories": db.query(func.count(models.Category.id)).scalar(),
        "total_comments": db.query(func.count(models.Comment.id)).scalar(),
    }


@router.get("/most-viewed")
def most_viewed(limit: int = 8, db: Session = Depends(get_db), _=Depends(get_current_user)):
    articles = (
        db.query(models.Article)
        .filter(models.Article.status == "published")
        .order_by(desc(models.Article.view_count))
        .limit(limit).all()
    )
    return [
        {
            "article_id": a.article_id,
            "title": a.title,
            "view_count": a.view_count,
            "author": a.author.name if a.author else "",
        }
        for a in articles
    ]


@router.get("/category-breakdown")
def category_breakdown(db: Session = Depends(get_db), _=Depends(get_current_user)):
    rows = (
        db.query(models.Category.name, func.count(models.Article.id))
        .outerjoin(models.Article, models.Article.category_id == models.Category.id)
        .group_by(models.Category.name).all()
    )
    return [{"category": r[0], "count": r[1]} for r in rows]


@router.get("/recent-articles")
def recent_articles(limit: int = 6, db: Session = Depends(get_db), _=Depends(get_current_user)):
    articles = (
        db.query(models.Article)
        .order_by(desc(models.Article.created_at))
        .limit(limit).all()
    )
    return [
        {
            "article_id": a.article_id,
            "title": a.title,
            "status": a.status,
            "author": a.author.name if a.author else "",
            "created_at": a.created_at,
        }
        for a in articles
    ]
