import AuthGuard from "../../components/AuthGuard";
import AdminShell from "./AdminShell";

export default function AdminLayout({ children }) {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
