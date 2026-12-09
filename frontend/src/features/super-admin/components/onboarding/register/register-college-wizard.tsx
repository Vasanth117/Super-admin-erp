"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  createRegistrationDraft,
  fetchPlatformOperators,
  fetchRegistrationDraft,
  fetchRegistrationWizardConfig,
  patchRegistrationDraft,
  provisionRegistrationDraft,
} from "@/features/super-admin/api/registration-wizard";
import { RegisterCollegeWizardSteps } from "@/features/super-admin/components/onboarding/register/register-college-wizard-steps";
import { RegisterSummarySidebar } from "@/features/super-admin/components/onboarding/register/register-summary-sidebar";
import { RegisterProvisionIssueModal } from "@/features/super-admin/components/onboarding/register/register-provision-issue-modal";
import { RegisterSaveDraftModal } from "@/features/super-admin/components/onboarding/register/register-save-draft-modal";
import { RegisterWizardFooter } from "@/features/super-admin/components/onboarding/register/register-wizard-footer";
import {
  REGISTER_STEPS,
  RegisterWizardStepper,
} from "@/features/super-admin/components/onboarding/register/register-wizard-stepper";
import { SuperAdminPageBackLink } from "@/features/super-admin/components/layout/super-admin-page-back-link";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { RegistrationDraft, RegistrationWizardConfig } from "@/features/super-admin/types/registration-wizard";
import { saShell } from "@/features/super-admin/styles/tokens";
import {
  RegisterWizardApiErrorAlert,
  RegisterWizardStepAlert,
} from "@/features/super-admin/components/onboarding/register/register-wizard-step-alert";
import {
  validateAllRegisterWizardSteps,
  validateRegisterWizardStep,
  validationFromProvisionError,
  type WizardValidationResult,
} from "@/features/super-admin/components/onboarding/register/register-wizard-validation";
import { cn } from "@/lib/utils";

export function RegisterCollegeStartScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startedRef = useRef(false);
  const forceNew = searchParams.get("new") === "1";

  const createMutation = useMutation({
    mutationFn: () => createRegistrationDraft({ forceNew }),
    onSuccess: ({ draft }) => {
      const step = Math.min(8, Math.max(1, draft.current_step || 1));
      router.replace(`/onboarding/register/${encodeURIComponent(draft.id)}?step=${step}`);
    },
  });

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    createMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per mount (guarded); forceNew from URL
  }, [forceNew]);

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2">
      <p className="text-sm text-[#64748b]">
        {forceNew ? "Starting a new registration…" : "Opening your registration draft…"}
      </p>
      {createMutation.isError ? (
        <p className="max-w-md text-center text-sm text-[#dc2626]">
          {createMutation.error instanceof Error ? createMutation.error.message : "Could not start registration."}
        </p>
      ) : null}
    </div>
  );
}

export function RegisterCollegeWizard({ draftId }: { draftId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<RegistrationDraft["data"]>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [stepValidation, setStepValidation] = useState<WizardValidationResult | null>(null);
  const [saveDraftOpen, setSaveDraftOpen] = useState(false);
  const [saveDraftPending, setSaveDraftPending] = useState(false);
  const [saveDraftError, setSaveDraftError] = useState<string | null>(null);
  const [provisionIssue, setProvisionIssue] = useState<WizardValidationResult | null>(null);
  const [provisionIssueOpen, setProvisionIssueOpen] = useState(false);
  const initialStepSyncedRef = useRef(false);
  const formDataRef = useRef<RegistrationDraft["data"]>({});
  const statusAlertRef = useRef<HTMLDivElement>(null);

  const configQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationWizardConfig(),
    queryFn: fetchRegistrationWizardConfig,
  });

  const draftQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationDraft(draftId),
    queryFn: () => fetchRegistrationDraft(draftId),
  });

  const operatorsQuery = useQuery({
    queryKey: ["super-admin", "platform-operators", "register"],
    queryFn: () => fetchPlatformOperators(80),
  });

  useEffect(() => {
    initialStepSyncedRef.current = false;
  }, [draftId]);

  useEffect(() => {
    if (!draftQuery.data) return;
    const serverData = draftQuery.data.data ?? {};
    setFormData(serverData);
    formDataRef.current = serverData;

    if (initialStepSyncedRef.current) return;
    initialStepSyncedRef.current = true;

    const fromUrl = Number(searchParams.get("step"));
    const fromDraft = draftQuery.data.current_step || 1;
    const resolved =
      Number.isFinite(fromUrl) && fromUrl >= 1 && fromUrl <= 8 ? Math.floor(fromUrl) : fromDraft;
    setStep(resolved);
  }, [draftQuery.data, searchParams]);

  const syncStepInUrl = useCallback(
    (nextStep: number) => {
      const clamped = Math.min(8, Math.max(1, nextStep));
      router.replace(`/onboarding/register/${encodeURIComponent(draftId)}?step=${clamped}`, { scroll: false });
    },
    [draftId, router],
  );

  const summary = draftQuery.data?.summary ?? {
    college_name: null,
    plan_label: null,
    estimated_students_display: null,
    target_go_live_display: null,
    assigned_specialist_name: null,
  };

  const stepKey = REGISTER_STEPS[step - 1]?.key ?? "institution";

  const patchMutation = useMutation({
    mutationFn: (payload: { nextStep?: number; step_key: string; step_data: Record<string, unknown> }) =>
      patchRegistrationDraft(draftId, {
        step_key: payload.step_key,
        step_data: payload.step_data,
        current_step: payload.nextStep,
      }),
    onSuccess: (draft) => {
      setSaveError(null);
      setStepValidation(null);
      const data = draft.data ?? {};
      setFormData(data);
      formDataRef.current = data;
      queryClient.setQueryData(superAdminQueryKeys.registrationDraft(draftId), draft);
      void queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.onboardingPage() });
    },
    onError: (e: Error) => setSaveError(e.message),
  });

  const provisionMutation = useMutation({
    mutationFn: () => provisionRegistrationDraft(draftId),
    onSuccess: (result) => {
      setProvisionIssueOpen(false);
      setProvisionIssue(null);
      router.push(`/onboarding/provisioning/${encodeURIComponent(result.tenant_id)}`);
    },
  });

  const openProvisionIssue = useCallback((issue: WizardValidationResult) => {
    setProvisionIssue(issue);
    setProvisionIssueOpen(true);
    setSaveError(null);
  }, []);

  const goToWizardStep = useCallback(
    (targetStep: number) => {
      const clamped = Math.min(8, Math.max(1, targetStep));
      setProvisionIssueOpen(false);
      setStep(clamped);
      syncStepInUrl(clamped);
      if (provisionIssue) {
        setStepValidation({
          title: "Fix this step before provisioning",
          summary: provisionIssue.summary,
          items: provisionIssue.items,
          fieldErrors: provisionIssue.fieldErrors,
        });
      }
      setProvisionIssue(null);
      requestAnimationFrame(() => {
        statusAlertRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    },
    [provisionIssue, syncStepInUrl],
  );

  const updateStepData = useCallback((key: string, patch: Record<string, unknown>) => {
    setSaveError(null);
    setStepValidation(null);
    setFormData((prev) => {
      const next = {
        ...prev,
        [key]: { ...(prev[key] ?? {}), ...patch },
      };
      formDataRef.current = next;
      return next;
    });
  }, []);

  const scrollToStatus = () => {
    requestAnimationFrame(() => {
      statusAlertRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const saveStep = async (activeStepKey: string, nextStep?: number) => {
    const snapshot = formDataRef.current;
    const data = (snapshot[activeStepKey] ?? {}) as Record<string, unknown>;
    await patchMutation.mutateAsync({
      step_key: activeStepKey,
      step_data: data,
      nextStep: nextStep ?? step,
    });
  };

  const onContinue = async () => {
    const snapshot = formDataRef.current;
    const validation = validateRegisterWizardStep(stepKey, snapshot);
    if (validation) {
      setStepValidation(validation);
      setSaveError(null);
      scrollToStatus();
      return;
    }
    setStepValidation(null);
    try {
      if (step < 8) {
        const next = step + 1;
        await saveStep(stepKey, next);
        setStep(next);
        syncStepInUrl(next);
      } else {
        const fullCheck = validateAllRegisterWizardSteps(snapshot);
        if (fullCheck) {
          openProvisionIssue(fullCheck);
          return;
        }
        await saveStep(stepKey, 8);
        try {
          await provisionMutation.mutateAsync();
        } catch (e) {
          openProvisionIssue(validationFromProvisionError(e));
          scrollToStatus();
        }
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not save this step. Try again.";
      setSaveError(message);
      scrollToStatus();
    }
  };

  const onBack = () => {
    if (step > 1) {
      setStepValidation(null);
      const prev = step - 1;
      setStep(prev);
      syncStepInUrl(prev);
    }
  };

  const persistCurrentStep = async () => {
    await saveStep(stepKey, step);
  };

  const closeSaveDraftModal = () => {
    if (saveDraftPending) return;
    setSaveDraftOpen(false);
    setSaveDraftError(null);
  };

  const onSaveDraftContinue = async () => {
    setSaveDraftPending(true);
    setSaveDraftError(null);
    try {
      await persistCurrentStep();
      setSaveDraftOpen(false);
    } catch (e) {
      setSaveDraftError(e instanceof Error ? e.message : "Could not save draft");
    } finally {
      setSaveDraftPending(false);
    }
  };

  const onSaveDraftAndLeave = async () => {
    setSaveDraftPending(true);
    setSaveDraftError(null);
    try {
      await persistCurrentStep();
      setSaveDraftOpen(false);
      router.push("/onboarding");
    } catch (e) {
      setSaveDraftError(e instanceof Error ? e.message : "Could not save draft");
    } finally {
      setSaveDraftPending(false);
    }
  };

  const config = configQuery.data;
  const loading = configQuery.isLoading || draftQuery.isLoading;

  const mergedSummary = useMemo(() => {
    const inst = formData.institution as Record<string, string> | undefined;
    const plan = formData.plan as Record<string, string> | undefined;
    const contacts = formData.contacts as Record<string, string> | undefined;
    const billing = (plan?.billing_interval ?? "annual").toString();
    const billingLabel = billing.charAt(0).toUpperCase() + billing.slice(1);
    let targetGoLive = summary.target_go_live_display;
    if (plan?.target_go_live_iso) {
      const parsed = new Date(plan.target_go_live_iso);
      targetGoLive = Number.isNaN(parsed.getTime())
        ? plan.target_go_live_iso.slice(0, 10)
        : parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    }
    return {
      ...summary,
      college_name: inst?.college_name ?? summary.college_name,
      plan_label: plan?.plan_name
        ? `${plan.plan_name} · ${billingLabel}`
        : plan?.plan_code
          ? `${plan.plan_code.replace(/_/g, " ")} · ${billingLabel}`
          : summary.plan_label,
      estimated_students_display: plan?.estimated_students
        ? Number(plan.estimated_students).toLocaleString()
        : summary.estimated_students_display,
      target_go_live_display: targetGoLive,
      assigned_specialist_name: contacts?.assigned_specialist_name ?? summary.assigned_specialist_name,
    };
  }, [formData, summary]);

  if (loading || !config) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-10 w-48 rounded-lg" />
        <Shimmer className="h-24 w-full max-w-3xl" />
        <Shimmer className="h-[480px] w-full" />
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <SuperAdminPageBackLink href="/onboarding" label="Onboarding" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Register a new college</h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Step {step} of 8 · progress is saved as a draft automatically.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dbeafe]"
          onClick={() => {
            setSaveDraftError(null);
            setSaveDraftOpen(true);
          }}
        >
          Save draft
        </button>
      </div>

      <RegisterProvisionIssueModal
        open={provisionIssueOpen}
        issue={provisionIssue}
        onClose={() => {
          setProvisionIssueOpen(false);
          setProvisionIssue(null);
        }}
        onGoToStep={goToWizardStep}
      />

      <RegisterSaveDraftModal
        open={saveDraftOpen}
        pending={saveDraftPending}
        collegeName={mergedSummary.college_name}
        error={saveDraftError}
        onClose={closeSaveDraftModal}
        onContinue={() => void onSaveDraftContinue()}
        onBackToOnboarding={() => void onSaveDraftAndLeave()}
      />

      <RegisterWizardStepper currentStep={step} />

      {draftQuery.data?.provision_hint ? (
        <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-sm text-[#1e40af]">
          {draftQuery.data.provision_hint}
        </div>
      ) : null}
      {draftQuery.data?.tenant_id ? (
        <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm text-[#166534]">
          This draft is linked to college tenant{" "}
          <span className="font-mono font-medium">{draftQuery.data.tenant_id}</span>. Provisioning will continue for that
          college.
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_345px]">
        <div className={cn(saShell.card, "p-6 sm:p-7")}>
          <RegisterCollegeWizardSteps
            step={step}
            stepKey={stepKey}
            config={config as RegistrationWizardConfig}
            formData={formData}
            operators={operatorsQuery.data ?? []}
            fieldErrors={stepValidation?.fieldErrors ?? {}}
            updateStepData={updateStepData}
          />

          <div ref={statusAlertRef}>
            {stepValidation ? <RegisterWizardStepAlert validation={stepValidation} /> : null}
            {saveError ? <RegisterWizardApiErrorAlert message={saveError} /> : null}
          </div>

          <RegisterWizardFooter
            draftSavedLabel={`Draft saved ${draftQuery.data?.updated_at_display ?? "just now"}`}
            step={step}
            continueLabel={
              step === 8
                ? provisionMutation.isPending
                  ? "Provisioning…"
                  : "Provision tenant"
                : patchMutation.isPending
                  ? "Saving…"
                  : "Continue"
            }
            continuePending={patchMutation.isPending || provisionMutation.isPending}
            onBack={onBack}
            onContinue={() => void onContinue()}
          />
        </div>

        <RegisterSummarySidebar summary={mergedSummary} />
      </div>
    </div>
  );
}
