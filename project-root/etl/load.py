import sys
import os
from datetime import datetime
import pandas as pd

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from backend.app.database import SessionLocal
from backend.app.models import (
    AnalyticsArticleViews,
    AnalyticsCategoryTrends,
    AnalyticsKeywordStats,
    AnalyticsAuthorActivity
)


def get_db():
    return SessionLocal()


def clear_analytics_tables(db):
    """Clear all existing analytics tables (idempotent)"""
    db.query(AnalyticsArticleViews).delete()
    db.query(AnalyticsCategoryTrends).delete()
    db.query(AnalyticsKeywordStats).delete()
    db.query(AnalyticsAuthorActivity).delete()
    db.commit()


def load_article_views(df, db):
    """Load most-viewed articles data"""
    for idx, row in df.iterrows():
        record = AnalyticsArticleViews(
            article_id=row['article_id'],
            title=row['title'],
            category=row['category'],
            author_name=row['author_name'],
            view_count=int(row['view_count']),
            rating_avg=float(row['rating_avg']) if pd.notna(row['rating_avg']) else None,
            comment_count=int(row['comment_count']),
            bookmark_count=int(row['bookmark_count']),
            tags=row['tags']
        )
        db.add(record)

    db.commit()


def load_category_trends(df, db):
    """Load category trends data"""
    for idx, row in df.iterrows():
        record = AnalyticsCategoryTrends(
            month_year=row['month_year'],
            category=row['category'],
            article_count=int(row['article_count']),
            total_views=int(row['total_views']),
            avg_views_per_article=float(row['avg_views_per_article']) if pd.notna(row['avg_views_per_article']) else None,
            avg_rating=float(row['avg_rating']) if pd.notna(row['avg_rating']) else None
        )
        db.add(record)

    db.commit()


def load_keyword_stats(df, db):
    """Load keyword statistics data"""
    for idx, row in df.iterrows():
        record = AnalyticsKeywordStats(
            keyword=row['keyword'],
            frequency=int(row['frequency']),
            category=row['category'],
            avg_views_for_keyword=float(row['avg_views_for_keyword']) if pd.notna(row['avg_views_for_keyword']) else None
        )
        db.add(record)

    db.commit()


def load_author_activity(df, db):
    """Load author activity metrics"""
    for idx, row in df.iterrows():
        record = AnalyticsAuthorActivity(
            author_id=row['author_id'],
            author_name=row['author_name'],
            total_articles=int(row['total_articles']),
            published_count=int(row['published_count']),
            total_views=int(row['total_views']),
            avg_views_per_article=float(row['avg_views_per_article']) if pd.notna(row['avg_views_per_article']) else None,
            avg_rating=float(row['avg_rating']) if pd.notna(row['avg_rating']) else None,
            total_comments=int(row['total_comments']),
            total_bookmarks=int(row['total_bookmarks'])
        )
        db.add(record)

    db.commit()
