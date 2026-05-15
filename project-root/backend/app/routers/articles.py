from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, func
from typing import List, Optional
from datetime import datetime
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user, require_roles

router = APIRouter(prefix="/api/articles", tags=["articles"])


def _generate_article_id(db: Session) -> str:
    now = datetime.utcnow()
    count = db.query(func.count(models.Article.id)).scalar() + 1
    return f"ART-{now.strftime('%Y%m')}-{count:04d}"


def _enrich(article: models.Article, db: Session, current_user) -> dict:
    avg = db.query(func.avg(models.Rating.rating)).filter(models.Rating.article_id == article.id).scalar()
    cnt = db.query(func.count(models.Comment.id)).filter(models.Comment.article_id == article.id).scalar()
    bm = db.query(models.Bookmark).filter(
        models.Bookmark.article_id == article.id,
        models.Bookmark.user_id == current_user.id
    ).first()
    d = {
        "id": article.id,
        "article_id": article.article_id,
        "title": article.title,
        "summary": article.summary,
        "content": article.content,
        "category_id": article.category_id,
        "tags": article.tags,
        "status": article.status,
        "view_count": article.view_count,
        "author_id": article.author_id,
        "author": {"id": article.author.id, "name": article.author.name, "email": article.author.email} if article.author else None,
        "reviewer_comment": article.reviewer_comment,
        "reviewed_at": article.reviewed_at,
        "published_at": article.published_at,
        "created_at": article.created_at,
        "updated_at": article.updated_at,
        "avg_rating": round(float(avg), 1) if avg else None,
        "comment_count": cnt,
        "is_bookmarked": bm is not None,
    }
    return d


@router.get("/", response_model=List[schemas.ArticleResponse])
def list_articles(
    status: Optional[str] = Query(None),
    category_id: Optional[int] = Query(None),
    tag: Optional[str] = Query(None),
    author_id: Optional[int] = Query(None),
    q: Optional[str] = Query(None),
    sort: str = Query("latest"),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(models.Article)

    # Role-based visibility
    if current_user.role == "employee":
        query = query.filter(models.Article.status == "published")
    elif current_user.role == "author":
        query = query.filter(
            or_(models.Article.author_id == current_user.id, models.Article.status == "published")
        )
    # reviewer and admin see all

    if status:
        query = query.filter(models.Article.status == status)
    if category_id:
        query = query.filter(models.Article.category_id == category_id)
    if tag:
        query = query.filter(models.Article.tags.ilike(f"%{tag}%"))
    if author_id:
        query = query.filter(models.Article.author_id == author_id)
    if q:
        term = f"%{q}%"
        query = query.filter(
            or_(
                models.Article.title.ilike(term),
                models.Article.content.ilike(term),
                models.Article.summary.ilike(term),
                models.Article.tags.ilike(term),
            )
        )

    if sort == "popular":
        query = query.order_by(desc(models.Article.view_count))
    else:
        query = query.order_by(desc(models.Article.created_at))

    articles = query.offset(skip).limit(limit).all()
    return [_enrich(a, db, current_user) for a in articles]


@router.post("/", response_model=schemas.ArticleResponse, status_code=201)
def create_article(
    data: schemas.ArticleCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "author")),
):
    article = models.Article(
        article_id=_generate_article_id(db),
        title=data.title,
        summary=data.summary,
        content=data.content,
        category_id=data.category_id,
        author_id=current_user.id,
        tags=data.tags or "",
        status=data.status,
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return _enrich(article, db, current_user)


@router.get("/my", response_model=List[schemas.ArticleResponse])
def my_articles(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    articles = (
        db.query(models.Article)
        .filter(models.Article.author_id == current_user.id)
        .order_by(desc(models.Article.created_at))
        .all()
    )
    return [_enrich(a, db, current_user) for a in articles]


@router.get("/bookmarks", response_model=List[schemas.ArticleResponse])
def my_bookmarks(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    bm_ids = [b.article_id for b in db.query(models.Bookmark).filter(models.Bookmark.user_id == current_user.id).all()]
    articles = db.query(models.Article).filter(models.Article.id.in_(bm_ids)).all()
    return [_enrich(a, db, current_user) for a in articles]


@router.get("/pending", response_model=List[schemas.ArticleResponse])
def pending_articles(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "reviewer")),
):
    articles = (
        db.query(models.Article)
        .filter(models.Article.status == "pending_approval")
        .order_by(models.Article.created_at)
        .all()
    )
    return [_enrich(a, db, current_user) for a in articles]


@router.get("/{article_id}", response_model=schemas.ArticleResponse)
def get_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    # visibility
    if current_user.role == "employee" and article.status != "published":
        raise HTTPException(status_code=403, detail="Article not published")
    if current_user.role == "author" and article.author_id != current_user.id and article.status != "published":
        raise HTTPException(status_code=403, detail="Access denied")

    article.view_count += 1
    db.commit()
    db.refresh(article)
    return _enrich(article, db, current_user)


@router.put("/{article_id}", response_model=schemas.ArticleResponse)
def update_article(
    article_id: str,
    data: schemas.ArticleUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    # Authors can only edit their own articles; admin can edit any
    if current_user.role == "author" and article.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your article")

    if data.title is not None:
        article.title = data.title
    if data.summary is not None:
        article.summary = data.summary
    if data.content is not None:
        article.content = data.content
    if data.category_id is not None:
        article.category_id = data.category_id
    if data.tags is not None:
        article.tags = data.tags
    if data.status is not None:
        if data.status == "published":
            article.published_at = datetime.utcnow()
        article.status = data.status

    db.commit()
    db.refresh(article)
    return _enrich(article, db, current_user)


@router.post("/{article_id}/review", response_model=schemas.ArticleResponse)
def review_article(
    article_id: str,
    data: schemas.ArticleReview,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "reviewer")),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    if article.status != "pending_approval":
        raise HTTPException(status_code=400, detail="Article is not pending approval")

    article.reviewer_id = current_user.id
    article.reviewer_comment = data.comment
    article.reviewed_at = datetime.utcnow()

    if data.action == "approve":
        article.status = "approved"
    else:
        article.status = "rejected"

    db.commit()
    db.refresh(article)
    return _enrich(article, db, current_user)


@router.post("/{article_id}/publish", response_model=schemas.ArticleResponse)
def publish_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "reviewer")),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    if article.status not in {"approved", "draft"}:
        raise HTTPException(status_code=400, detail="Only approved or draft articles can be published")
    article.status = "published"
    article.published_at = datetime.utcnow()
    db.commit()
    db.refresh(article)
    return _enrich(article, db, current_user)


@router.delete("/{article_id}")
def delete_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    if current_user.role == "author" and article.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your article")
    if current_user.role not in {"admin", "author"}:
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    db.delete(article)
    db.commit()
    return {"message": f"Article {article_id} deleted"}


@router.post("/{article_id}/bookmark")
def toggle_bookmark(
    article_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    bm = db.query(models.Bookmark).filter(
        models.Bookmark.article_id == article.id,
        models.Bookmark.user_id == current_user.id,
    ).first()
    if bm:
        db.delete(bm)
        db.commit()
        return {"bookmarked": False}
    else:
        db.add(models.Bookmark(article_id=article.id, user_id=current_user.id))
        db.commit()
        return {"bookmarked": True}


@router.post("/{article_id}/rate")
def rate_article(
    article_id: str,
    data: schemas.RatingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    existing = db.query(models.Rating).filter(
        models.Rating.article_id == article.id,
        models.Rating.user_id == current_user.id,
    ).first()
    if existing:
        existing.rating = data.rating
    else:
        db.add(models.Rating(article_id=article.id, user_id=current_user.id, rating=data.rating))
    db.commit()
    avg = db.query(func.avg(models.Rating.rating)).filter(models.Rating.article_id == article.id).scalar()
    return {"avg_rating": round(float(avg), 1) if avg else None}
