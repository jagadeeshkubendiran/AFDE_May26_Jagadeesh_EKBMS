# How to Run EKBMS Application

Open **two PowerShell terminals** from your project folder:

---

## Terminal 1 — Backend (FastAPI)

```powershell
cd "d:\OneDrive - Prodapt Solutions Private Limited\Documents\AFDE_PROJECTS_Week_1\AFDE_May26_Jagadeesh_EKBMS\project-root\backend"

..\..\..\..\AFDE_May26_Jagadeesh_CCRTS\backend_env\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
```

Wait until you see:
```
INFO: Uvicorn running on http://0.0.0.0:8002
```

---

## Terminal 2 — Frontend (React)

```powershell
$env:PATH = "d:\OneDrive - Prodapt Solutions Private Limited\Documents\AFDE_PROJECTS_Week_1\AFDE_May26_Jagadeesh_CCRTS\node-v22.16.0-win-x64;$env:PATH"

cd "d:\OneDrive - Prodapt Solutions Private Limited\Documents\AFDE_PROJECTS_Week_1\AFDE_May26_Jagadeesh_EKBMS\project-root\frontend"

..\..\..\..\AFDE_May26_Jagadeesh_CCRTS\node-v22.16.0-win-x64\npm.cmd run dev
```

Wait until you see:
```
VITE ready in ... ms
Local: http://localhost:5175/
```

---

## Open in Browser

| URL | What |
|-----|------|
| http://localhost:5175 | **Main App (use this)** |
| http://localhost:8002/docs | API Swagger Docs |

---

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ekbms.com | Admin@123 |
| Author | author@ekbms.com | Author@123 |
| Reviewer | reviewer@ekbms.com | Review@123 |
| Employee | employee@ekbms.com | Emp@1234 |

> On the login page, click the role button to auto-fill credentials, then click **Sign In**.

---

## To Stop

Press `Ctrl + C` in each terminal.

---

## Notes

- Backend runs on port **8002**, frontend on **5175** (avoid conflict with CCRTS/HTMS).
- The SQLite database is auto-created at `database/ekbms.db` on first run.
- Uploaded files are stored in `uploads/` folder.
- The `$env:PATH` line in Terminal 2 is required for the portable Node.js.
