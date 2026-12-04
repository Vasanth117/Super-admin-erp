# Super Admin frontend

Standalone Next.js app for the College ERP **Super Admin** console (separate from `e:\ERPSYSTEM\frontend`).

## Setup

```powershell
cd e:\Super-admin-erp\frontend
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8002
NEXT_PUBLIC_API_PREFIX=/api/v1
```

Start the Super Admin API (see `e:\Super-admin-erp\backend`) with `PYTHONPATH` including `e:\ERPSYSTEM\backend`.

```powershell
npm run dev
```

Open [http://localhost:3002/login](http://localhost:3002/login).

## Progress

See `e:\Super-admin-erp\SUPER_ADMIN_FRONTEND_PROGRESS.md` for the Figma page checklist and integration status.