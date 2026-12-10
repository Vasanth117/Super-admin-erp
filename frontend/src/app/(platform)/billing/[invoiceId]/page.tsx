import { BillingInvoiceDetailScreen } from "@/features/super-admin/components/billing/billing-invoice-detail-screen";

type Props = {
  params: Promise<{ invoiceId: string }>;
  searchParams: Promise<{ action?: string }>;
};

export default async function BillingInvoicePage({ params, searchParams }: Props) {
  const { invoiceId } = await params;
  const { action } = await searchParams;
  return <BillingInvoiceDetailScreen invoiceId={invoiceId} initialAction={action} />;
}