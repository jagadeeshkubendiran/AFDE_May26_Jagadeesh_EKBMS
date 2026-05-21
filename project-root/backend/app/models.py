from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, func
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(200), nullable=False)
    role = Column(String(20), nullable=False, default="employee")  # admin/author/reviewer/employee
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    articles = relationship("Article", back_populates="author", foreign_keys="Article.author_id")
    comments = relationship("Comment", back_populates="user")
    bookmarks = relationship("Bookmark", back_populates="user")
    ratings = relationship("Rating", back_populates="user")


class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    articles = relationship("Article", back_populates="category")


class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(String(20), unique=True, index=True, nullable=False)
    title = Column(String(300), nullable=False)
    summary = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    tags = Column(Text, nullable=True, default="")  # comma-separated
    status = Column(String(30), nullable=False, default="draft")
    # draft / pending_approval / approved / rejected / published / archived
    view_count = Column(Integer, default=0)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewer_comment = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    published_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    author = relationship("User", back_populates="articles", foreign_keys=[author_id])
    reviewer = relationship("User", foreign_keys=[reviewer_id])
    category = relationship("Category", back_populates="articles")
    attachments = relationship("Attachment", back_populates="article", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="article", cascade="all, delete-orphan")
    ratings = relationship("Rating", back_populates="article", cascade="all, delete-orphan")
    bookmarks = relationship("Bookmark", back_populates="article", cascade="all, delete-orphan")


class Attachment(Base):
    __tablename__ = "attachments"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=False)
    stored_name = Column(String(200), nullable=False)
    original_name = Column(String(200), nullable=False)
    file_size = Column(Integer, nullable=False)
    file_type = Column(String(50), nullable=False)
    uploaded_at = Column(DateTime, server_default=func.now())

    article = relationship("Article", back_populates="attachments")


class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    article = relationship("Article", back_populates="comments")
    user = relationship("User", back_populates="comments")


class Rating(Base):
    __tablename__ = "ratings"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    created_at = Column(DateTime, server_default=func.now())

    article = relationship("Article", back_populates="ratings")
    user = relationship("User", back_populates="ratings")


class Bookmark(Base):
    __tablename__ = "bookmarks"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    article = relationship("Article", back_populates="bookmarks")
    user = relationship("User", back_populates="bookmarks")


class AnalyticsArticleViews(Base):
    __tablename__ = "analytics_article_views"
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(String(20), nullable=False)
    title = Column(String(300), nullable=False)
    category = Column(String(100), nullable=True)
    author_name = Column(String(100), nullable=False)
    view_count = Column(Integer, nullable=False)
    rating_avg = Column(Float, nullable=True)
    comment_count = Column(Integer, nullable=False)
    bookmark_count = Column(Integer, nullable=False)
    tags = Column(Text, nullable=True)
    etl_run_at = Column(DateTime, server_default=func.now())


class AnalyticsCategoryTrends(Base):
    __tablename__ = "analytics_category_trends"
    id = Column(Integer, primary_key=True, index=True)
    month_year = Column(String(7), nullable=False)
    category = Column(String(100), nullable=False)
    article_count = Column(Integer, nullable=False)
    total_views = Column(Integer, nullable=False)
    avg_views_per_article = Column(Float, nullable=True)
    avg_rating = Column(Float, nullable=True)
    etl_run_at = Column(DateTime, server_default=func.now())


class AnalyticsKeywordStats(Base):
    __tablename__ = "analytics_keyword_stats"
    id = Column(Integer, primary_key=True, index=True)
    keyword = Column(String(100), nullable=False)
    frequency = Column(Integer, nullable=False)
    category = Column(String(100), nullable=True)
    avg_views_for_keyword = Column(Float, nullable=True)
    etl_run_at = Column(DateTime, server_default=func.now())


class AnalyticsAuthorActivity(Base):
    __tablename__ = "analytics_author_activity"
    id = Column(Integer, primary_key=True, index=True)
    author_id = Column(String(10), nullable=False)
    author_name = Column(String(100), nullable=False)
    total_articles = Column(Integer, nullable=False)
    published_count = Column(Integer, nullable=False)
    total_views = Column(Integer, nullable=False)
    avg_views_per_article = Column(Float, nullable=True)
    avg_rating = Column(Float, nullable=True)
    total_comments = Column(Integer, nullable=False)
    total_bookmarks = Column(Integer, nullable=False)
    etl_run_at = Column(DateTime, server_default=func.now())
