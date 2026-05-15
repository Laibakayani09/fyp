"use client";

import { useRouter } from "next/navigation";
import { Users, FileText, LogOut, LayoutDashboard } from "lucide-react";

export default function AgentDashboard() {
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRole");
        router.push("/auth/signin");
    };

    return (
        <div className="flex min-h-screen bg-[#0f172a] text-gray-100">

            {/* Sidebar */}
            <aside className="w-64 bg-[#1e293b] border-r border-white/5 flex flex-col h-screen fixed">
                <div className="p-6 flex items-center gap-3 border-b border-white/5">
                    <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-green-500/30">
                        AG
                    </div>
                    <h1 className="text-xl font-bold tracking-wide">
                        Agent<span className="text-green-400">Panel</span>
                    </h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {[
                        { name: "Dashboard", icon: <LayoutDashboard size={20} /> },
                        { name: "My Students", icon: <Users size={20} /> },
                        { name: "Applications", icon: <FileText size={20} /> },
                    ].map((item) => (
                        <button
                            key={item.name}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-gray-100 transition-all"
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition"
                    >
                        <LogOut size={20} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 ml-64 p-8">
                <h2 className="text-2xl font-bold text-white mb-2">Agent Dashboard</h2>
                <p className="text-gray-400 mb-8">Manage your students and their visa applications.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: "Assigned Students", value: "—", color: "bg-green-500" },
                        { label: "Active Applications", value: "—", color: "bg-blue-500" },
                        { label: "Approved", value: "—", color: "bg-purple-500" },
                    ].map((stat, i) => (
                        <div
                            key={i}
                            className="bg-[#1e293b] border border-white/5 p-6 rounded-2xl flex items-center gap-4 shadow-lg"
                        >
                            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center shadow-lg`}>
                                <Users size={20} className="text-white" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
