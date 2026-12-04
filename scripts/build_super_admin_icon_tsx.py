"""Build Super Admin icon TSX files under frontend/src/components/Icons/generated.

Uses:
1. Existing ERP Figma-exported TSX when the Lucide slug matches (e:\\ERPSYSTEM\\frontend\\...\\generated).
2. Otherwise thin wrappers around lucide-react (24px, strokeWidth 2) per Figma design system.

Run: py -3 scripts/build_super_admin_icon_tsx.py
Optional Figma SVG export: py -3 scripts/export_figma_super_admin_icons.py --refresh-manifest
"""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "frontend" / "src" / "components" / "Icons"
GENERATED = OUT_DIR / "generated"
MANIFEST = OUT_DIR / "manifest.json"
ERP_GENERATED = ROOT.parent / "ERPSYSTEM" / "frontend" / "src" / "components" / "icons" / "erp" / "generated"

# From Figma frame 2:32 — Icons · Lucide (24px, 2px stroke)
FIGMA_ICONS: list[dict[str, str]] = [
    {"name": "layout-dashboard", "nodeId": "2:38"},
    {"name": "building-2", "nodeId": "2:47"},
    {"name": "rocket", "nodeId": "2:53"},
    {"name": "refresh-cw", "nodeId": "2:59"},
    {"name": "target", "nodeId": "2:64"},
    {"name": "layers", "nodeId": "2:69"},
    {"name": "puzzle", "nodeId": "2:72"},
    {"name": "receipt", "nodeId": "2:77"},
    {"name": "wallet", "nodeId": "2:81"},
    {"name": "users", "nodeId": "2:87"},
    {"name": "palette", "nodeId": "2:94"},
    {"name": "settings", "nodeId": "2:98"},
    {"name": "plug", "nodeId": "2:104"},
    {"name": "code", "nodeId": "2:108"},
    {"name": "activity", "nodeId": "2:111"},
    {"name": "triangle-alert", "nodeId": "2:116"},
    {"name": "shield", "nodeId": "2:119"},
    {"name": "key-round", "nodeId": "2:123"},
    {"name": "scroll-text", "nodeId": "2:129"},
    {"name": "database-backup", "nodeId": "2:137"},
    {"name": "bell", "nodeId": "2:141"},
    {"name": "life-buoy", "nodeId": "2:149"},
    {"name": "chart-line", "nodeId": "2:153"},
    {"name": "scale", "nodeId": "2:160"},
    {"name": "presentation", "nodeId": "2:165"},
    {"name": "sliders-horizontal", "nodeId": "2:176"},
    {"name": "search", "nodeId": "2:180"},
    {"name": "plus", "nodeId": "2:184"},
    {"name": "chevron-down", "nodeId": "2:187"},
    {"name": "chevron-right", "nodeId": "2:190"},
    {"name": "chevron-left", "nodeId": "2:193"},
    {"name": "download", "nodeId": "2:198"},
    {"name": "upload", "nodeId": "2:203"},
    {"name": "filter", "nodeId": "2:206"},
    {"name": "ellipsis", "nodeId": "2:211"},
    {"name": "check", "nodeId": "2:214"},
    {"name": "x", "nodeId": "2:218"},
    {"name": "calendar", "nodeId": "2:224"},
    {"name": "circle-help", "nodeId": "2:229"},
    {"name": "arrow-up-right", "nodeId": "2:233"},
    {"name": "trending-up", "nodeId": "2:237"},
    {"name": "trending-down", "nodeId": "2:241"},
    {"name": "graduation-cap", "nodeId": "2:246"},
    {"name": "user", "nodeId": "2:250"},
    {"name": "server", "nodeId": "2:256"},
    {"name": "globe", "nodeId": "2:261"},
    {"name": "mail", "nodeId": "2:265"},
    {"name": "lock", "nodeId": "2:269"},
    {"name": "eye", "nodeId": "2:273"},
    {"name": "clock", "nodeId": "2:277"},
    {"name": "circle-check", "nodeId": "2:281"},
    {"name": "circle-x", "nodeId": "2:286"},
    {"name": "info", "nodeId": "2:291"},
    {"name": "credit-card", "nodeId": "2:295"},
    {"name": "file-text", "nodeId": "2:302"},
    {"name": "history", "nodeId": "2:307"},
    {"name": "zap", "nodeId": "2:310"},
    {"name": "cpu", "nodeId": "2:322"},
    {"name": "hard-drive", "nodeId": "2:328"},
    {"name": "mail-check", "nodeId": "2:333"},
    {"name": "play", "nodeId": "2:336"},
    {"name": "pause", "nodeId": "2:340"},
    {"name": "rotate-ccw", "nodeId": "2:344"},
    {"name": "trash-2", "nodeId": "2:351"},
    {"name": "pencil", "nodeId": "2:355"},
    {"name": "copy", "nodeId": "2:359"},
    {"name": "external-link", "nodeId": "2:364"},
    {"name": "log-out", "nodeId": "2:369"},
    {"name": "moon", "nodeId": "2:372"},
    {"name": "user-plus", "nodeId": "2:378"},
    {"name": "shield-check", "nodeId": "2:382"},
    {"name": "fingerprint", "nodeId": "2:393"},
    {"name": "monitor", "nodeId": "2:398"},
    {"name": "smartphone", "nodeId": "2:402"},
    {"name": "cloud", "nodeId": "2:405"},
    {"name": "megaphone", "nodeId": "2:409"},
    {"name": "message-square", "nodeId": "2:412"},
    {"name": "ticket", "nodeId": "2:418"},
    {"name": "send", "nodeId": "2:422"},
    {"name": "git-branch", "nodeId": "2:428"},
    {"name": "link", "nodeId": "2:432"},
    {"name": "columns-3", "nodeId": "2:437"},
    {"name": "list", "nodeId": "2:445"},
    {"name": "kanban", "nodeId": "2:450"},
    {"name": "arrow-left", "nodeId": "2:454"},
    {"name": "map-pin", "nodeId": "2:458"},
    {"name": "phone", "nodeId": "2:461"},
    {"name": "building", "nodeId": "2:474"},
    {"name": "circle-dot", "nodeId": "2:478"},
    {"name": "circle", "nodeId": "2:481"},
    {"name": "star", "nodeId": "2:484"},
    {"name": "sparkles", "nodeId": "2:491"},
    {"name": "box", "nodeId": "2:496"},
    {"name": "package", "nodeId": "2:502"},
    {"name": "banknote", "nodeId": "2:507"},
    {"name": "percent", "nodeId": "2:512"},
    {"name": "file-up", "nodeId": "2:518"},
    {"name": "gauge", "nodeId": "2:522"},
    {"name": "database", "nodeId": "2:527"},
    {"name": "network", "nodeId": "2:534"},
    {"name": "webhook", "nodeId": "2:539"},
    {"name": "key", "nodeId": "2:544"},
    {"name": "bot", "nodeId": "2:552"},
    {"name": "flag", "nodeId": "2:556"},
    {"name": "file-pen", "nodeId": "2:561"},
    {"name": "briefcase", "nodeId": "2:565"},
    {"name": "hand-coins", "nodeId": "2:572"},
    {"name": "handshake", "nodeId": "2:579"},
]


def pascal_case(slug: str) -> str:
    return "".join(part.capitalize() for part in slug.split("-")) + "Icon"


def lucide_import_name(slug: str) -> str:
    parts = slug.split("-")
    return "".join(p.capitalize() if p != "3" else "3" for p in parts)


def write_lucide_wrapper(slug: str) -> None:
    comp = pascal_case(slug)
    lucide = lucide_import_name(slug)
    path = GENERATED / f"{slug}.tsx"
    content = f'''import {{ {lucide} }} from "lucide-react";
import type {{ LucideProps }} from "lucide-react";

import {{ cn }} from "@/lib/utils";

/** Figma design system: icon/{slug} — Lucide 24px / 2px stroke */
export function {comp}(props: LucideProps) {{
  const {{ className, strokeWidth = 2, size = 24, ...rest }} = props;
  return (
    <{lucide}
      className={{cn("shrink-0", className)}}
      size={{size}}
      strokeWidth={{strokeWidth}}
      aria-hidden
      {{...rest}}
    />
  );
}}
'''
    path.write_text(content, encoding="utf-8")


def copy_erp_tsx(slug: str) -> bool:
    src = ERP_GENERATED / f"{slug}.tsx"
    if not src.is_file():
        return False
    text = src.read_text(encoding="utf-8")
    text = re.sub(
        r"/\*\*.*?\*/\s*",
        f"/** Figma design system: icon/{slug} — sourced from ERP Figma SVG export */\n",
        text,
        count=1,
        flags=re.DOTALL,
    )
    (GENERATED / f"{slug}.tsx").write_text(text, encoding="utf-8")
    return True


def write_index(icons: list[dict]) -> None:
    lines = [
        "/** Super Admin design system icons (Figma 01 · Lucide 24px). */",
        "",
    ]
    for icon in icons:
        comp = pascal_case(icon["name"])
        lines.append(f'export {{ {comp} }} from "./generated/{icon["name"]}";')
    (OUT_DIR / "index.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")

    names = [i["name"] for i in icons]
    (OUT_DIR / "names.ts").write_text(
        "/** Auto-generated icon name union. */\n"
        f"export type SuperAdminIconName =\n  | "
        + "\n  | ".join(f'"{n}"' for n in names)
        + ";\n",
        encoding="utf-8",
    )

    reg: list[str] = [
        'import type { ComponentType } from "react";',
        'import type { LucideProps } from "lucide-react";',
        "",
        'import type { SuperAdminIconName } from "./names";',
        "",
    ]
    for icon in icons:
        comp = pascal_case(icon["name"])
        reg.append(f'import {{ {comp} }} from "./generated/{icon["name"]}";')
    reg.append("")
    reg.append(
        "export const superAdminIconRegistry: Record<"
        "SuperAdminIconName, ComponentType<LucideProps>"
        "> = {"
    )
    for icon in icons:
        comp = pascal_case(icon["name"])
        reg.append(f'  "{icon["name"]}": {comp},')
    reg.append("};")
    reg.append("")
    (OUT_DIR / "registry.ts").write_text("\n".join(reg) + "\n", encoding="utf-8")

    if not (OUT_DIR / "super-admin-icon.tsx").is_file():
        (OUT_DIR / "super-admin-icon.tsx").write_text(
            '''import type { LucideProps } from "lucide-react";

import type { SuperAdminIconName } from "./names";
import { superAdminIconRegistry } from "./registry";

export type SuperAdminIconProps = LucideProps & {
  name: SuperAdminIconName;
};

export function SuperAdminIcon({ name, ...props }: SuperAdminIconProps) {
  const Icon = superAdminIconRegistry[name];
  if (!Icon) return null;
  return <Icon {...props} />;
}
''',
            encoding="utf-8",
        )


def main() -> None:
    GENERATED.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(FIGMA_ICONS, indent=2), encoding="utf-8")
    copied = 0
    wrapped = 0
    for icon in FIGMA_ICONS:
        slug = icon["name"]
        if copy_erp_tsx(slug):
            copied += 1
        else:
            write_lucide_wrapper(slug)
            wrapped += 1
    write_index(FIGMA_ICONS)
    print(
        f"Wrote {len(FIGMA_ICONS)} icons: {copied} from ERP SVG exports, {wrapped} lucide wrappers"
    )


if __name__ == "__main__":
    main()