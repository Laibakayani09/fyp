"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, Settings, LogOut } from "lucide-react";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin", icon: <LayoutDashboard size={20} /> },
  { name: "Students",  href: "/admin/students", icon: <Users size={20} /> },
  { name: "Settings",  href: "/admin/settings", icon: <Settings size={20} /> },
];

function getTitle(pathname) {
  if (pathname === "/admin") return "Dashboard";
  if (pathname.startsWith("/admin/students")) return "Students";
  if (pathname.startsWith("/admin/settings")) return "Settings";
  return "Admin";
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userRole");
    router.push("/auth/signin");
  };

  return (
    <div className="flex min-h-screen bg-[#0f172a] text-gray-100 font-sans">
      <aside className="w-60 bg-[#1e293b] border-r border-white/5 flex flex-col h-screen fixed z-20">
        <div className="p-5 flex items-center gap-3 border-b border-white/5">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/30">
            A
          </div>
          <h1 className="text-base font-bold tracking-wide">
            SmartVisa <span className="text-purple-400">Admin</span>
          </h1>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
                  isActive
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-900/50"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-100"
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition text-sm"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden ml-60">
        <header className="h-14 bg-[#1e293b]/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 flex-shrink-0">
          <h2 className="text-base font-semibold text-white">{getTitle(pathname)}</h2>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500" />
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
