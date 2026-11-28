import { redirect } from "next/navigation";

export default async function ReceiptRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Redirect directly to the public bill invoice viewer
  redirect(`/api/backend/v1/payments/${encodeURIComponent(id)}/invoice`);
}
