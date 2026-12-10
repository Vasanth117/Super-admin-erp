import type {
  ContractAutoRenewResult,
  ContractDetailPage,
  ContractsPage,
  ContractsViewMode,
  ContractStartRenewalResult,
} from "@/features/super-admin/types/contracts-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchContractsPage(options?: {
  year?: number;
  month?: number;
  view?: ContractsViewMode;
}): Promise<ContractsPage> {
  const params = new URLSearchParams();
  if (options?.year) params.set("year", String(options.year));
  if (options?.month) params.set("month", String(options.month));
  if (options?.view) params.set("view", options.view);
  const qs = params.toString();
  return apiRequest<ContractsPage>(`/platform/commerce/contracts/page${qs ? `?${qs}` : ""}`);
}

export async function fetchContractDetailPage(contractId: string): Promise<ContractDetailPage> {
  return apiRequest<ContractDetailPage>(
    `/platform/commerce/contracts/${encodeURIComponent(contractId)}/page`,
  );
}

export async function patchContractAutoRenew(
  contractId: string,
  enabled: boolean,
): Promise<ContractAutoRenewResult> {
  return apiRequest<ContractAutoRenewResult>(
    `/platform/commerce/contracts/${encodeURIComponent(contractId)}/auto-renew`,
    {
      method: "PATCH",
      body: JSON.stringify({ enabled }),
    },
  );
}

export async function startContractRenewal(contractId: string): Promise<ContractStartRenewalResult> {
  return apiRequest<ContractStartRenewalResult>(
    `/platform/commerce/contracts/${encodeURIComponent(contractId)}/start-renewal`,
    { method: "POST" },
  );
}