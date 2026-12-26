import ProtectedArea from "@/components/auth/ProtectedArea";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function OperatorLayout({ children }) {
  return (
    <ProtectedArea roles={["operator"]}>
      <DashboardShell role="operator">{children}</DashboardShell>
    </ProtectedArea>
  );
}
