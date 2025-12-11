"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Home, 
  TrendingUp, 
  CheckCircle, 
  FileText, 
  DollarSign, 
  School, 
  Clock, 
  MessageSquare, 
  LogOut, 
  HelpCircle,
  User
} from "lucide-react"; 

export default function Sidebar({ selected, onSelect }) {
  const router = useRouter();

  const modules = [
    { name: "Home", icon: <Home size={20} /> },
    { name: "Profile", icon: <User size={20} /> },
    { name: "Success Probability", icon: <TrendingUp size={20} /> },
    { name: "Eligibility Predictor", icon: <CheckCircle size={20} /> },
    { name: "Document Checker", icon: <FileText size={20} /> },
    { name: "Cost Estimator", icon: <DollarSign size={20} /> },
    { name: "University Compare", icon: <School size={20} /> },
    { name: "Visa Timeline", icon: <Clock size={20} /> },
    { name: "ChatBot", icon: <MessageSquare size={20} /> },
  ];

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to sign out?");
    if (confirmLogout) {
      router.push("/auth/signin");
    }
  };

  return (
    <div className="h-screen w-72 bg-[#0e0e12] border-r border-white/10 flex flex-col justify-between relative z-20 shadow-2xl">
      
      {/* Logo */}
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
            <span className="text-xl">S</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide leading-none">
              Smart<span className="text-blue-400">Visa</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-medium tracking-widest mt-1">AI PORTAL</p>
          </div>
        </div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">Menu</p>
      </div>

      {/* Navigation Modules */}
      <div className="flex-1 overflow-y-auto px-4 space-y-2 scrollbar-hide">
        {modules.map((module) => {
          const isActive = selected === module.name;
          return (
            <button
              key={module.name}
              onClick={() => onSelect(module.name)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group
                ${isActive 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                }
              `}
            >
              <span className={`transition-colors ${isActive ? "text-white" : "group-hover:text-blue-400"}`}>
                {module.icon}
              </span>
              <span className="font-medium text-sm tracking-wide">{module.name}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]"></div>}
            </button>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-md space-y-2">
        
        {/* ✅ Updated Help Button */}
        <button 
          onClick={() => onSelect("Help & Support")} // Dashboard ko bataye ga
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all 
            ${selected === "Help & Support" ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
        >
           <HelpCircle size={20} />
           <span className="font-medium text-sm">Help & Support</span>
        </button>

        <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all group">
           <LogOut size={20} className="group-hover:-translate-x-1 transition-transform"/>
           <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>

    </div>
  );
}