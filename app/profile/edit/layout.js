"use client";

import { useState } from "react";
import AuthGuard from "../../../components/AuthGuard";
import Sidebar from "../../../components/sidebar";
import Navbar from "../../../components/navbar";

export default function ProfileEditLayout({ children }) {
    const [selectedModule, setSelectedModule] = useState("Profile"); // Default to Profile for sidebar highlight

    // Handler to navigate back to dashboard if user clicks other sidebar items
    const handleModuleSelect = (moduleName) => {
        if (moduleName !== "Profile") {
            // Redirect to dashboard with query param or state? 
            // Ideally we just go to dashboard and let it handle default, 
            // but to be precise we might need a way to tell dashboard which module to open.
            // For now, simple redirect to dashboard is safer than complex state sync.
            window.location.href = `/dashboard?tab=${moduleName}`;
        }
    };

    return (
        <AuthGuard allowedRoles={["student"]}>
            <div className="flex min-h-screen bg-[#09090b] text-white relative overflow-hidden font-sans selection:bg-purple-500/30">
                {/* Background Glows (Matching Dashboard) */}
                <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-purple-900/20 rounded-full blur-[150px] pointer-events-none" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[150px] pointer-events-none" />

                {/* 1. SIDEBAR */}
                <Sidebar selected="Profile" onSelect={handleModuleSelect} />

                <div className="flex-1 flex flex-col relative z-10 h-screen">
                    {/* 2. NAVBAR */}
                    <Navbar />

                    <main className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                        <div className="max-w-7xl mx-auto">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </AuthGuard>
    );
}
