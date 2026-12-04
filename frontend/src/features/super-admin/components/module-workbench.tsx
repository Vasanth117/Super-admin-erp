import {
  moduleWorkbench,
  type SuperAdminModuleId,
} from "@/features/super-admin/config/modules";
import { saShell } from "@/features/super-admin/styles/tokens";

type Props = {
  moduleId: SuperAdminModuleId;
};

export function SuperAdminModuleWorkbench({ moduleId }: Props) {
  const meta = moduleWorkbench[moduleId];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#64748b]">
          {meta.description}
        </p>
      </div>

      <div className={`${saShell.card} p-6`}>
        <p className="text-sm font-medium text-[#0f172a]">Figma reference</p>
        <p className="mt-1 text-sm text-[#64748b]">{meta.figmaPage}</p>
        <p className="mt-4 text-sm font-medium text-[#0f172a]">Backend integration</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#475569]">
          {meta.apiHints.map((hint) => (
            <li key={hint}>
              <code className="rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[13px]">{hint}</code>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-[#94a3b8]">
          Screen workflows from Figma are being implemented in this module next. Navigation and
          API mapping are wired; UI will not simulate successful mutations without backend
          confirmation.
        </p>
      </div>
    </div>
  );
}