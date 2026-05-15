"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

const ROLE_HOME = {
    admin: "/admin",
    student: "/dashboard",
    agent: "/agent",
};

const ROLE_LABEL = {
    admin: "Admin Panel",
    student: "Student Dashboard",
    agent: "Agent Dashboard",
};

// allowedRoles: string[] — if provided, users whose role is not in the list
// are shown a SweetAlert then redirected to their own home.
export default function AuthGuard({ children, allowedRoles }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");

        if (!token) {
            router.push("/auth/signin?error=auth_required");
            return;
        }

        if (allowedRoles && allowedRoles.length > 0) {
            const role = localStorage.getItem("userRole");
            if (!allowedRoles.includes(role)) {
                const home = ROLE_HOME[role] || "/auth/signin";
                const destination = ROLE_LABEL[role] || "your dashboard";

                Swal.fire({
                    icon: "error",
                    title: "Access Denied",
                    text: `You don't have permission to view this page. Redirecting you to ${destination}.`,
                    confirmButtonText: "OK",
                    confirmButtonColor: "#3b82f6",
                    background: "#18181b",
                    color: "#f4f4f5",
                    iconColor: "#ef4444",
                    timer: 3000,
                    timerProgressBar: true,
                }).then(() => {
                    router.push(home);
                });
                return;
            }
        }

        setAuthorized(true);
    }, [router, allowedRoles]);

    if (!authorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
                <div className="text-white text-xl animate-pulse">Checking authentication...</div>
            </div>
        );
    }

    return <>{children}</>;
}
