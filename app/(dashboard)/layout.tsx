import { PanelShell } from "@/components/layout/PanelShell";
import { requireAdmin } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return <PanelShell>{children}</PanelShell>;
}
