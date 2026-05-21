from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from . import models
from .routers import auth, articles, categories, users, dashboard, comments, attachments, analytics
from .auth import hash_password
from sqlalchemy.orm import Session
from .database import SessionLocal

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Enterprise Knowledge Base Management System",
    description="EKBMS API — Phase 1 & Phase 2 (ETL Analytics)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5175", "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(articles.router)
app.include_router(categories.router)
app.include_router(users.router)
app.include_router(dashboard.router)
app.include_router(comments.router)
app.include_router(attachments.router)
app.include_router(analytics.router)


def seed():
    db: Session = SessionLocal()
    try:
        # Seed categories
        cats = ["HR Policies", "IT Support", "Infrastructure", "Training Materials", "Finance", "Operations", "Onboarding", "SOPs"]
        for name in cats:
            if not db.query(models.Category).filter(models.Category.name == name).first():
                db.add(models.Category(name=name))
        db.commit()

        # Seed users
        demo_users = [
            {"name": "Admin User", "email": "admin@ekbms.com", "password": "Admin@123", "role": "admin"},
            {"name": "Alice Author", "email": "author@ekbms.com", "password": "Author@123", "role": "author"},
            {"name": "Robert Reviewer", "email": "reviewer@ekbms.com", "password": "Review@123", "role": "reviewer"},
            {"name": "Eve Employee", "email": "employee@ekbms.com", "password": "Emp@1234", "role": "employee"},
        ]
        for u in demo_users:
            if not db.query(models.User).filter(models.User.email == u["email"]).first():
                db.add(models.User(
                    name=u["name"],
                    email=u["email"],
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                ))
        db.commit()
    finally:
        db.close()


@app.on_event("startup")
def startup():
    seed()


@app.get("/")
def root():
    return {"message": "EKBMS API running", "docs": "/docs"}
