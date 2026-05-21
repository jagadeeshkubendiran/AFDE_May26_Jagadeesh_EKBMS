from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime

VALID_ROLES = {"admin", "author", "reviewer", "employee"}
VALID_STATUSES = {"draft", "pending_approval", "approved", "rejected", "published", "archived"}


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "employee"

    @field_validator("role")
    @classmethod
    def validate_role(cls, v):
        if v not in VALID_ROLES:
            raise ValueError(f"role must be one of {sorted(VALID_ROLES)}")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    created_at: Optional[datetime] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ── Categories ────────────────────────────────────────────────────────────────

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class CategoryResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    description: Optional[str] = None
    created_at: Optional[datetime] = None


# ── Articles ──────────────────────────────────────────────────────────────────

class ArticleCreate(BaseModel):
    title: str
    summary: Optional[str] = None
    content: str
    category_id: Optional[int] = None
    tags: Optional[str] = ""
    status: str = "draft"

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        if v not in {"draft", "pending_approval"}:
            raise ValueError("Initial status must be draft or pending_approval")
        return v


class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    category_id: Optional[int] = None
    tags: Optional[str] = None
    status: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        if v is not None and v not in VALID_STATUSES:
            raise ValueError(f"status must be one of {sorted(VALID_STATUSES)}")
        return v


class ArticleReview(BaseModel):
    action: str  # "approve" or "reject"
    comment: Optional[str] = None

    @field_validator("action")
    @classmethod
    def validate_action(cls, v):
        if v not in {"approve", "reject"}:
            raise ValueError("action must be approve or reject")
        return v


class AuthorInfo(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    email: str


class ArticleResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    article_id: str
    title: str
    summary: Optional[str] = None
    content: str
    category_id: Optional[int] = None
    tags: Optional[str] = ""
    status: str
    view_count: int = 0
    author_id: int
    author: Optional[AuthorInfo] = None
    reviewer_comment: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    avg_rating: Optional[float] = None
    comment_count: Optional[int] = None
    is_bookmarked: Optional[bool] = None


# ── Comments ──────────────────────────────────────────────────────────────────

class CommentCreate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    article_id: int
    user_id: int
    content: str
    created_at: Optional[datetime] = None
    user: Optional[AuthorInfo] = None


# ── Ratings ───────────────────────────────────────────────────────────────────

class RatingCreate(BaseModel):
    rating: int

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v):
        if not 1 <= v <= 5:
            raise ValueError("rating must be between 1 and 5")
        return v


# ── Attachments ───────────────────────────────────────────────────────────────

class AttachmentResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    article_id: int
    stored_name: str
    original_name: str
    file_size: int
    file_type: str
    uploaded_at: Optional[datetime] = None


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_articles: int
    published: int
    pending_approval: int
    draft: int
    archived: int
    total_users: int
    total_categories: int
    total_comments: int


# ── Analytics (ETL) ───────────────────────────────────────────────────────────

class AnalyticsArticleViewsRow(BaseModel):
    model_config = {"from_attributes": True}
    article_id: str
    title: str
    category: Optional[str] = None
    author_name: str
    view_count: int
    rating_avg: Optional[float] = None
    comment_count: int
    bookmark_count: int
    tags: Optional[str] = None


class AnalyticsCategoryTrendRow(BaseModel):
    model_config = {"from_attributes": True}
    month_year: str
    category: str
    article_count: int
    total_views: int
    avg_views_per_article: Optional[float] = None
    avg_rating: Optional[float] = None


class AnalyticsKeywordStatsRow(BaseModel):
    model_config = {"from_attributes": True}
    keyword: str
    frequency: int
    category: Optional[str] = None
    avg_views_for_keyword: Optional[float] = None


class AnalyticsAuthorActivityRow(BaseModel):
    model_config = {"from_attributes": True}
    author_id: str
    author_name: str
    total_articles: int
    published_count: int
    total_views: int
    avg_views_per_article: Optional[float] = None
    avg_rating: Optional[float] = None
    total_comments: int
    total_bookmarks: int
