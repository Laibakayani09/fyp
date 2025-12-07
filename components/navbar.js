"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { BellIcon, Cog6ToothIcon } from "@heroicons/react/24/outline"; // require heroicons installed

export default function Navbar() {
  const router = useRouter();

  const menuItems = [
    { name: "Career", path: "/career" },
    { name: "Blogs", path: "/blogs" },
    { name: "Country", path: "/country" },
    { name: "Our Story", path: "/our-story" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Pricing", path: "/pricing" },
  ];

  const currentUser = {
    name: "Noor Fatima",
    avatar: "image.png",
  };

  return (
    <nav className="bg-gray-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div
            className="flex-shrink-0 text-2xl font-bold text-indigo-400 cursor-pointer"
            onClick={() => router.push("/")}
          >
            SmartVisa
          </div>

          {/* Menu Items */}
          <div className="hidden md:flex space-x-6">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => router.push(item.path)}
                className="hover:text-indigo-300 transition-colors text-lg font-medium"
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button
              onClick={() => router.push("/notifications")}
              className="relative p-2 rounded-full hover:bg-gray-800 transition"
            >
              <BellIcon className="h-6 w-6 text-white" />
              <span className="absolute top-0 right-0 inline-block w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Settings */}
            <button
              onClick={() => router.push("/settings")}
              className="p-2 rounded-full hover:bg-gray-800 transition"
            >
              <Cog6ToothIcon className="h-6 w-6 text-white" />
            </button>

            {/* User Avatar */}
            <div
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-500 cursor-pointer"
              onClick={() => router.push("/profile")}
            >
              <img
                src={currentUser.avatar}
                alt="User Avatar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
