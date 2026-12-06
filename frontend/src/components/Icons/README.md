# Super Admin icons (Figma design system)

Source: Figma page **01 – Design System** → frame **Icons · Lucide (24px, 2px stroke)** (`node 2:32`).

Each Lucide slug is a `.tsx` file under `generated/` (e.g. `layout-dashboard.tsx` → `LayoutDashboardIcon`).

## Usage

```tsx
import { LayoutDashboardIcon } from "@/components/Icons";
import { SuperAdminIcon } from "@/components/Icons/super-admin-icon";

<LayoutDashboardIcon className="size-5 text-[#2563eb]" />
<SuperAdminIcon name="building-2" size={24} />
```

## Regenerate

From repo root (copies matching SVG-based TSX from College ERP icon library when available):

```powershell
py -3 scripts/build_super_admin_icon_tsx.py
```

For fresh SVG export from this Figma file (needs `FIGMA_ACCESS_TOKEN` in `.env`):

```powershell
py -3 scripts/export_figma_super_admin_icons.py --refresh-manifest
```

Or from `frontend/`:

```powershell
npm run generate:icons
```