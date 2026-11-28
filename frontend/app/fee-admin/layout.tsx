import { FeeAdminLayout } from "@/components/layout/fee-admin-layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fee Admin Workspace — Brightway Computer Education",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <FeeAdminLayout>{children}</FeeAdminLayout>;
}
