import ProtectedArea from "@/components/auth/ProtectedArea";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function AdminLayout({ children }) {
  return (
    <ProtectedArea roles={["admin"]}>
      <DashboardShell role="admin">{children}</DashboardShell>
    </ProtectedArea>
  );
}
