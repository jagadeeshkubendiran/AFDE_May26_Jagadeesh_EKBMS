# Enterprise Knowledge Base Management System (EKBMS)

**AFDE May 2026 Capstone Project**  
**Participant:** Jagadeesh K R | **Batch:** AFDE_May26 | **Project Code:** EKBMS

---

## Project Overview

A full-stack knowledge base platform for centralized article management and discovery — from authoring through review, publication, and consumption.

Built with role-based access control (Admin, Author, Reviewer, Employee), article categorization, collaborative workflows, content ratings, bookmarking, and advanced analytics.

---

## Phase 1: Knowledge Base Management

### Features Implemented

- **User Authentication** — JWT-based login/register with role-based access control
- **Article Management** — Create, edit, publish, archive articles with rich formatting
- **Workflow** — Status transitions: Draft → Pending Approval → Published/Rejected/Archived
- **Categories** — Organize articles by category with management interface
- **Collaborative Review** — Reviewers approve/reject articles with comments
- **Ratings & Comments** — Users rate (1–5 stars) and comment on published articles
- **Bookmarking** — Save favorite articles for quick reference
- **Search & Filter** — Full-text search by title/category and status filters
- **Dashboard** — Article statistics, status distribution, category breakdown

### Role Capabilities

| Feature | Admin | Author | Reviewer | Employee |
|---------|-------|--------|----------|----------|
| Create Article | ✅ | ✅ | ❌ | ❌ |
| Edit Own Article | ✅ | ✅ | ❌ | ❌ |
| Review Articles | ✅ | ❌ | ✅ | ❌ |
| Publish Article | ✅ | ❌ | ❌ | ❌ |
| View All Articles | ✅ | ✅ | ✅ | ✅ |
| Rate Article | ✅ | ✅ | ✅ | ✅ |
| Comment | ✅ | ✅ | ✅ | ✅ |
| Bookmark | ✅ | ✅ | ✅ | ✅ |
| Manage Categories | ✅ | ❌ | ❌ | ❌ |
| User Management | ✅ | ❌ | ❌ | ❌ |

---

## Phase 2: ETL Analytics & Reporting

Phase 2 extends EKBMS with a Pandas-based ETL pipeline for comprehensive article analytics, usage tracking, and performance KPIs.

### ETL Workflow

The pipeline follows three distinct stages:

**1. Extract** — `etl/extract.py`
- Reads CSV article data (150 records) from `datasets/articles_dataset.csv`
- Validates schema and data types
- Returns clean Pandas DataFrame

**2. Transform** — `etl/transform.py`
- **Article Views**: Selects top 50 most-viewed articles for dashboard
- **Category Trends**: Monthly article counts + views per category with averages
- **Keyword Stats**: Explodes tags and search keywords; counts frequency with avg views per keyword
- **Author Activity**: Per-author KPIs (articles, published count, total views, avg rating, comments, bookmarks)

All transformations use Pandas groupby, aggregation, and statistical operations for robust analytics.

**3. Load** — `etl/load.py`
- Clears existing analytics tables (idempotent DELETE-then-INSERT)
- Loads transformed DataFrames into SQLite analytics tables:
  - `analytics_article_views` (50 rows)
  - `analytics_category_trends` (79 rows)
  - `analytics_keyword_stats` (15 rows)
  - `analytics_author_activity` (5 rows)

### Running the ETL

From `project-root/`:

```powershell
..\..\..\backend_env\Scripts\python.exe etl/run_etl.py
```

Expected output:
```
============================================================
EKBMS ETL Pipeline - Extract, Transform, Load
============================================================

STAGE 1: EXTRACT
Extracted 150 article records

STAGE 2: TRANSFORM
Created 50 most-viewed articles records
Created 79 category trend records
Created 15 keyword stats records
Created 5 author activity records

STAGE 3: LOAD
Loaded 50 article views records
Loaded 79 category trends records
Loaded 15 keyword stats records
Loaded 5 author activity records

============================================================
ETL PIPELINE COMPLETED SUCCESSFULLY
Total records processed: 150 articles
Execution time: 0.12 seconds
============================================================
```

### Analytics Dashboard

Access via **http://localhost:5175/analytics** (Admin/Reviewer only).

Four real-time charts populated from ETL outputs:

**1. Most Viewed Articles** (Horizontal Bar Chart)
- Top 20 articles sorted by view count
- Direct link to article detail

**2. Category Volume Trends** (Multi-line)
- Monthly article counts for each category (Jan–Dec 2024)
- Identifies seasonal patterns and category hotspots

**3. Top Keywords** (Bar Chart)
- Top 20 keywords by frequency (from tags + search keywords)
- Avg views associated with each keyword

**4. Author Performance** (Bar + Table)
- Horizontal bar: Total views per author (top 8)
- Detailed metrics: articles, published count, views, avg rating, comments

### Analytics API Endpoints

All protected with `require_roles("admin", "reviewer")`:

| Endpoint | Returns | Purpose |
|----------|---------|---------|
| `GET /api/analytics/most-viewed-articles` | Top 20 articles by view count | Dashboard chart |
| `GET /api/analytics/category-trends` | Monthly volumes per category | Trend analysis |
| `GET /api/analytics/keyword-stats` | Top 30 keywords + frequency | Search optimization |
| `GET /api/analytics/author-activity` | Per-author KPIs | Performance tracking |

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Recharts, Axios, Vite 5 |
| **Backend** | Python 3.14, FastAPI 0.136, Uvicorn |
| **Database** | SQLite (via SQLAlchemy ORM) |
| **Auth** | JWT (python-jose), bcrypt |
| **ETL** | Pandas 2.0+, NumPy |
| **Tools** | VS Code, Postman, GitHub |

---

## Project Structure

```
project-root/
├── datasets/                           # ETL data
│   └── articles_dataset.csv            # 150 article records
├── etl/                                # Pandas ETL pipeline
│   ├── extract.py                      # Read & validate CSV
│   ├── transform.py                    # 4 transform functions
│   ├── load.py                         # INSERT to analytics tables
│   └── run_etl.py                      # Orchestrator with logging
├── backend/                            # FastAPI app
│   ├── app/
│   │   ├── main.py                     # Entry point + seeding
│   │   ├── database.py                 # SQLAlchemy + SQLite
│   │   ├── models.py                   # ORM models (Phase 1 + Phase 2 analytics)
│   │   ├── schemas.py                  # Pydantic schemas
│   │   ├── auth.py                     # JWT + bcrypt
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── articles.py
│   │       ├── categories.py
│   │       ├── users.py
│   │       ├── dashboard.py
│   │       ├── comments.py
│   │       ├── attachments.py
│   │       └── analytics.py            # Phase 2: 4 endpoints
│   └── requirements.txt
├── frontend/                           # React Vite app
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ArticleList.jsx
│   │   │   ├── ArticleCreate.jsx
│   │   │   ├── ArticleDetail.jsx
│   │   │   ├── ApprovalQueue.jsx
│   │   │   ├── CategoryManagement.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   └── Analytics.jsx           # Phase 2: 4 chart sections
│   │   ├── components/Layout.jsx
│   │   ├── services/api.js
│   │   ├── context/AuthContext.jsx
│   │   └── App.jsx
│   └── package.json
├── database/
│   └── ekbms.db                        # SQLite DB (auto-created)
├── HOW_TO_RUN.md
└── README.md
```

---

## Setup & Running

### Prerequisites
- Python 3.10+ (already available)
- Node.js 18+ — use the **portable version** included (`..\..\AFDE_May26_Jagadeesh_CCRTS\node-v22.16.0-win-x64\`)

### Backend

```powershell
cd project-root\backend

# Use shared backend environment from CCRTS
..\..\..\AFDE_May26_Jagadeesh_CCRTS\backend_env\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
```

**Backend:** http://localhost:8002  
**Swagger API Docs:** http://localhost:8002/docs

### Frontend

```powershell
cd project-root\frontend

# Use shared portable Node.js
..\..\..\AFDE_May26_Jagadeesh_CCRTS\node-v22.16.0-win-x64\npm.cmd run dev
```

**Frontend:** http://localhost:5175

### Quick Start (PowerShell)

```powershell
# Terminal 1 - Backend
cd project-root\backend
..\..\..\AFDE_May26_Jagadeesh_CCRTS\backend_env\Scripts\python.exe -m uvicorn app.main:app --port 8002 --reload

# Terminal 2 - Frontend
cd project-root\frontend
..\..\..\AFDE_May26_Jagadeesh_CCRTS\node-v22.16.0-win-x64\npm.cmd run dev

# Terminal 3 - ETL (optional, one-time or periodic)
cd project-root
..\..\..\AFDE_May26_Jagadeesh_CCRTS\backend_env\Scripts\python.exe etl/run_etl.py
```

---

## Demo Credentials

| Role | Email | Password |
|------|-------|---------|
| Admin | admin@ekbms.com | Admin@123 |
| Author | author@ekbms.com | Author@123 |
| Reviewer | reviewer@ekbms.com | Review@123 |
| Employee | employee@ekbms.com | Emp@1234 |

---

## Phase 2: Dataset Schema

### `datasets/articles_dataset.csv` (150 rows)

| Column | Type | Description |
|--------|------|-------------|
| `article_id` | string | Unique ID (ART-2024-NNNN) |
| `title` | string | Article title |
| `category` | string | Category (8 categories) |
| `tags` | string | Comma-separated tags |
| `author_name` | string | Author name (5 authors) |
| `author_id` | string | Author ID (AUTH-NNN) |
| `status` | string | published/draft/approved/archived |
| `view_count` | int | Number of views (10–910) |
| `rating_avg` | float | Average rating (2.0–5.0) |
| `comment_count` | int | Comment count |
| `created_date` | date | Creation date |
| `published_date` | date | Publication date |
| `month_year` | string | YYYY-MM for aggregation |
| `search_keywords` | string | Comma-separated search keywords |
| `bookmark_count` | int | Bookmark count |

**Distribution targets (realistic):**
- 8 categories (~18-20 rows each)
- 5 authors (~30 rows each)
- Jan–Dec 2024 (~12-13 rows/month)
- view_count: Power-law-like distribution (20% articles get 80% views)
- Status: 70% published, 15% draft, 10% approved, 5% archived

---

## Future Enhancements

- AI-based content categorization & tagging
- Scheduled ETL jobs (cron-based)
- Real-time collaboration (WebSocket)
- Email notifications on article updates
- Advanced search (Elasticsearch)
- Mobile application
- Predictive analytics (trending topics)
- Cloud deployment (AWS/Azure)

---

## API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login → JWT |
| GET | /api/auth/me | Current user |

### Articles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/articles/ | List (with filters) |
| POST | /api/articles/ | Create |
| GET | /api/articles/{id} | Detail + comments |
| PUT | /api/articles/{id} | Update |
| DELETE | /api/articles/{id} | Delete (Admin) |
| POST | /api/articles/{id}/review | Approve/Reject |
| POST | /api/articles/{id}/rate | Submit rating |
| POST | /api/articles/{id}/bookmark | Toggle bookmark |

### Categories, Users, Dashboard, Comments, Attachments
See Phase 1 documentation or `/docs` endpoint for full API reference.

### Analytics (Phase 2)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/analytics/most-viewed-articles | Top articles by views |
| GET | /api/analytics/category-trends | Monthly trends per category |
| GET | /api/analytics/keyword-stats | Keyword frequency + metrics |
| GET | /api/analytics/author-activity | Per-author KPIs |

---

## Testing

### Manual Testing Flow

1. Start backend and frontend (see Setup above)
2. Run ETL pipeline: `python etl/run_etl.py`
3. Login as **admin@ekbms.com** (Admin@123)
4. Navigate to **ETL Analytics** in sidebar
5. Verify all 4 charts render with data:
   - ✅ Most Viewed Articles (top 20)
   - ✅ Category Volume Trends (monthly)
   - ✅ Top Keywords (frequency)
   - ✅ Author Performance (views + metrics)

### API Testing

Use Swagger UI at **http://localhost:8002/docs**:
- Test login → get JWT
- Use JWT in "Authorize" button
- Test analytics endpoints with role guards (admin/reviewer only)

---

## Notes

- Backend runs on port **8002**, frontend on **5175** (avoid conflicts with CCRTS on 8000/5173)
- SQLite database auto-created at `database/ekbms.db` on first run
- Uploaded files stored in `uploads/` folder
- ETL outputs: 50 + 79 + 15 + 5 = 149 total analytics rows from 150 article source records
- SLA-free KBM — focus is article discoverability and author activity tracking
