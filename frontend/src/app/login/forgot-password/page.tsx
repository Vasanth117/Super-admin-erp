import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-6">
      <div className="max-w-md rounded-xl border border-[#e8ecf2] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-[#0f172a]">Forgot password</h1>
        <p className="mt-2 text-sm text-[#64748b]">
          Password reset for platform operators is handled by your identity administrator. Contact
          platform security or use your organization&apos;s SSO reset flow when enabled.
        </p>
        <Link href="/login" className="mt-6 inline-block text-sm font-medium text-[#2563eb]">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}