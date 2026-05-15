import AuthGuard from "../../components/AuthGuard";

export default function AgentLayout({ children }) {
    return (
        <AuthGuard allowedRoles={["agent"]}>
            {children}
        </AuthGuard>
    );
}
