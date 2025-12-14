"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard({ children }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        // Check for token on client side
        const token = localStorage.getItem("accessToken");

        if (!token) {
            // Redirect to login if no token found
            router.push("/auth/signin?error=auth_required");
        } else {
            // Allow access if token exists
            setAuthorized(true);
        }
    }, [router]);

    // Show nothing or a loading spinner while checking auth status
    if (!authorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
                <div className="text-white text-xl animate-pulse">Checking authentication...</div>
            </div>
        );
    }

    return <>{children}</>;
}
