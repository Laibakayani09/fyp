import AuthGuard from "../../components/AuthGuard";

export default function DashboardLayout({ children }) {
    return (
        <AuthGuard allowedRoles={["student"]}>
            {children}
        </AuthGuard>
    );
}
