from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import (
    AnalyticsArticleViews,
    AnalyticsCategoryTrends,
    AnalyticsKeywordStats,
    AnalyticsAuthorActivity
)
from ..schemas import (
    AnalyticsArticleViewsRow,
    AnalyticsCategoryTrendRow,
    AnalyticsKeywordStatsRow,
    AnalyticsAuthorActivityRow
)
from ..auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


def require_admin_or_reviewer(user=Depends(get_current_user)):
    if user.role not in ["admin", "reviewer"]:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Access denied")
    return user


@router.get("/most-viewed-articles", response_model=List[AnalyticsArticleViewsRow])
def get_most_viewed_articles(
    db: Session = Depends(get_db),
    user=Depends(require_admin_or_reviewer)
):
    """Get top 20 most-viewed articles by view count"""
    articles = db.query(AnalyticsArticleViews).order_by(
        AnalyticsArticleViews.view_count.desc()
    ).limit(20).all()
    return articles


@router.get("/category-trends", response_model=List[AnalyticsCategoryTrendRow])
def get_category_trends(
    db: Session = Depends(get_db),
    user=Depends(require_admin_or_reviewer)
):
    """Get monthly category volume trends"""
    trends = db.query(AnalyticsCategoryTrends).order_by(
        AnalyticsCategoryTrends.month_year,
        AnalyticsCategoryTrends.category
    ).all()
    return trends


@router.get("/keyword-stats", response_model=List[AnalyticsKeywordStatsRow])
def get_keyword_stats(
    db: Session = Depends(get_db),
    user=Depends(require_admin_or_reviewer)
):
    """Get top 30 keywords by frequency with average views"""
    keywords = db.query(AnalyticsKeywordStats).order_by(
        AnalyticsKeywordStats.frequency.desc()
    ).limit(30).all()
    return keywords


@router.get("/author-activity", response_model=List[AnalyticsAuthorActivityRow])
def get_author_activity(
    db: Session = Depends(get_db),
    user=Depends(require_admin_or_reviewer)
):
    """Get per-author activity metrics and performance KPIs"""
    authors = db.query(AnalyticsAuthorActivity).order_by(
        AnalyticsAuthorActivity.total_views.desc()
    ).all()
    return authors
