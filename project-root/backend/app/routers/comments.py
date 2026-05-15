from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user

router = APIRouter(prefix="/api/articles", tags=["comments"])


@router.get("/{article_id}/comments", response_model=List[schemas.CommentResponse])
def list_comments(article_id: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return (
        db.query(models.Comment)
        .filter(models.Comment.article_id == article.id)
        .order_by(models.Comment.created_at)
        .all()
    )


@router.post("/{article_id}/comments", response_model=schemas.CommentResponse, status_code=201)
def add_comment(
    article_id: str,
    data: schemas.CommentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(models.Article).filter(models.Article.article_id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    comment = models.Comment(
        article_id=article.id,
        user_id=current_user.id,
        content=data.content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not your comment")
    db.delete(comment)
    db.commit()
    return {"message": "Comment deleted"}
