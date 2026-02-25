"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  Calendar,
  LogOut,
  User,
  Settings,
  CreditCard,
  X,
  Check,
  Trash2,
  ExternalLink
} from "lucide-react";

export default function Navbar({ onModuleSelect }) {
  const router = useRouter();
  const searchInputRef = useRef(null);
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // Dropdown States
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // 1. User Data
  const [currentUser, setCurrentUser] = useState({
    name: "Student",
    email: "",
    avatar: "",
    plan: "Student"
  });

  useEffect(() => {
    const fetchNavbarProfile = async () => {
      try {
        const { profileService } = await import("@/app/services/profileService");
        const profile = await profileService.getProfile();
        if (profile) {
          const userObj = profile.user || {};
          const fullName = profile.first_name
            ? `${profile.first_name} ${profile.last_name || ""}`
            : (userObj.first_name ? `${userObj.first_name} ${userObj.last_name || ""}` : "Student");

          setCurrentUser({
            name: fullName.trim() || "Student",
            email: userObj.email || "No email",
            avatar: profile.profile_picture || "",
            plan: "Student"
          });
        }
      } catch (error) {
        console.error("Failed to fetch profile for Navbar:", error);
      }
    };
    fetchNavbarProfile();
  }, []);

  // 2. Interactive Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Visa application status updated", time: "2m ago", read: false, type: "info" },
    { id: 2, text: "Action Required: Upload Bank Statement", time: "1h ago", read: false, type: "alert" },
    { id: 3, text: "University of Toronto intake open", time: "5h ago", read: true, type: "success" },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (e, id) => {
    e.stopPropagation();
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  // 3. Dynamic Date
  const [currentDate, setCurrentDate] = useState("");
  useEffect(() => {
    const date = new Date();
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    setCurrentDate(date.toLocaleDateString('en-US', options));
  }, []);

  // 4. Keyboard Shortcut (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 5. Smart Search Function
  const dummySearchData = [
    "University of Toronto", "Visa Timeline", "Canada Fees", "IELTS Requirement", "USA F1 Visa", "Scholarships in Italy"
  ];

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchValue(query);
    if (query.length > 0) {
      setSearchResults(dummySearchData.filter(item => item.toLowerCase().includes(query.toLowerCase())));
    } else {
      setSearchResults([]);
    }
  };

  // 6. Logout Function
  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      router.push("/auth/signin");
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full h-20 bg-[#0e0e12]/80 backdrop-blur-xl border-b border-white/5 flex items-center px-4 md:px-8 justify-between relative">

      {/* --- LEFT: Search Bar --- */}
      <div className={`flex-1 max-w-xl transition-all ${showMobileSearch ? "absolute inset-0 z-50 bg-[#0e0e12] px-4 flex items-center" : ""}`}>
        <div className={`relative group w-full ${!showMobileSearch && "hidden md:block"}`}>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-500 group-focus-within:text-blue-400 transition-colors" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchValue}
            onChange={handleSearch}
            className="block w-full pl-10 pr-12 py-2.5 border border-white/10 rounded-xl leading-5 bg-black/20 text-gray-300 placeholder-gray-500 focus:outline-none focus:bg-black/40 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 sm:text-sm transition-all shadow-inner"
            placeholder="Search universities, visas... (Cmd+K)"
          />

          {/* Clear Button */}
          {searchValue && (
            <button onClick={() => { setSearchValue(""); setSearchResults([]); }} className="absolute inset-y-0 right-10 flex items-center text-gray-500 hover:text-white">
              <X size={14} />
            </button>
          )}

          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            {showMobileSearch ? (
              <button onClick={() => setShowMobileSearch(false)}><X size={18} className="text-gray-400" /></button>
            ) : (
              <span className="text-gray-600 text-xs border border-white/10 rounded px-1.5 py-0.5 pointer-events-none">⌘K</span>
            )}
          </div>

          {/* Search Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-[#1a1a2e] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
              {searchResults.map((result, i) => (
                <div key={i} className="px-4 py-3 hover:bg-white/5 cursor-pointer text-sm text-gray-300 flex items-center gap-2">
                  <Search size={14} className="text-gray-500" />
                  {result}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mobile Search Icon Trigger */}
        {!showMobileSearch && (
          <button
            onClick={() => setShowMobileSearch(true)}
            className="md:hidden p-2 text-gray-400 hover:text-white bg-white/5 rounded-lg"
          >
            <Search size={20} />
          </button>
        )}
      </div>

      {/* --- RIGHT: Actions & Profile --- */}
      <div className="flex items-center gap-3 md:gap-4 ml-4">

        {/* Calendar Widget */}
        <div className="relative">
          <div
            onClick={() => setShowCalendar(!showCalendar)}
            className="hidden lg:flex items-center gap-2 text-gray-400 text-xs font-medium border-r border-white/10 pr-4 mr-1 cursor-pointer hover:text-white transition"
          >
            <div className="p-1.5 bg-white/5 rounded-md text-blue-400">
              <Calendar size={14} />
            </div>
            <span>{currentDate}</span>
          </div>
          {/* Mini Calendar Popup */}
          {showCalendar && (
            <div className="absolute top-full mt-2 right-0 bg-[#1a1a2e] border border-white/10 p-4 rounded-xl shadow-xl z-50 w-64 text-center">
              <p className="text-white font-bold mb-2">December 2025</p>
              <div className="grid grid-cols-7 gap-1 text-xs text-gray-400">
                <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
                {Array.from({ length: 31 }, (_, i) => (
                  <div key={i} className={`p-1 rounded hover:bg-white/10 cursor-pointer ${i === 9 ? "bg-blue-600 text-white" : ""}`}>{i + 1}</div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Help Button (Functional) */}
        <button
          onClick={() => onModuleSelect && onModuleSelect("Help & Support")} // ✅ Opens Help Section
          className="p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-all hidden sm:block relative group"
        >
          <HelpCircle size={20} />
          {/* Tooltip */}
          <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none">
            Get Support
          </span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#0e0e12] animate-pulse"></span>
            )}
          </button>

          {/* Notification Dropdown */}
          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-80 bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-white/5 flex justify-between items-center">
                    <h4 className="font-semibold text-white text-sm">Notifications</h4>
                    {unreadCount > 0 && <span className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full">{unreadCount} New</span>}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => markAsRead(notif.id)}
                        className={`p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer transition flex gap-3 group relative ${!notif.read ? "bg-blue-900/10" : ""}`}
                      >
                        <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notif.read ? "bg-blue-500" : "bg-transparent"}`}></div>
                        <div className="flex-1">
                          <p className={`text-sm ${!notif.read ? "text-white font-medium" : "text-gray-400"}`}>{notif.text}</p>
                          <p className="text-[10px] text-gray-500 mt-1">{notif.time}</p>
                        </div>
                        {/* Delete Button (Visible on Hover) */}
                        <button
                          onClick={(e) => deleteNotification(e, notif.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )) : (
                      <div className="p-8 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
                        <Bell size={24} className="opacity-20" />
                        No notifications yet
                      </div>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="w-full py-3 text-xs text-center text-blue-400 hover:text-blue-300 font-medium border-t border-white/5 flex items-center justify-center gap-2">
                      <Check size={14} /> Mark all as read
                    </button>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <div
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 pl-2 cursor-pointer group select-none"
          >
            {/* Avatar with Fallback */}
            <div className="relative">
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt="User"
                  className="h-9 w-9 rounded-full object-cover border border-white/10 group-hover:border-blue-500/50 transition-all ring-2 ring-transparent group-hover:ring-blue-500/20"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm border border-white/10">
                  {currentUser.name.charAt(0)}
                </div>
              )}
              <div className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-[#0e0e12]"></div>
            </div>

            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                {currentUser.plan}
              </p>
            </div>

            <ChevronDown size={14} className={`text-gray-500 group-hover:text-white transition-transform duration-300 ${showProfileMenu ? "rotate-180" : ""}`} />
          </div>

          {/* Profile Menu Dropdown */}
          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-60 bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl z-50 p-2"
                >
                  <div className="px-3 py-3 border-b border-white/5 mb-2">
                    <p className="text-sm text-white font-medium">Signed in as</p>
                    <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => { onModuleSelect && onModuleSelect("Profile"); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white rounded-lg transition"
                    >
                      <User size={16} /> My Profile
                    </button>
                    <button
                      onClick={() => alert("Settings page is under development!")}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white rounded-lg transition"
                    >
                      <Settings size={16} /> Account Settings
                    </button>
                    <button
                      onClick={() => alert("Billing portal opening...")}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white rounded-lg transition"
                    >
                      <CreditCard size={16} /> Billing & Plan
                    </button>
                    <div className="h-px bg-white/10 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </nav>
  );
}