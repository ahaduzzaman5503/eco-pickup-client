import ProtectedArea from "@/components/auth/ProtectedArea";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function DashboardLayout({ children }) {
  return (
    <ProtectedArea roles={["customer"]}>
      <DashboardShell role="customer">{children}</DashboardShell>
    </ProtectedArea>
  );
}
