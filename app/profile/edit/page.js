"use client";

import { useState } from "react";
import { User, GraduationCap, Globe, Plane, DollarSign, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation"; // Import useRouter

import BioDataForm from "../../../components/profile/BioDataForm";
import EducationSection from "../../../components/profile/EducationSection";
import LanguageTestsSection from "../../../components/profile/LanguageTestsSection";
import TravelHistorySection from "../../../components/profile/TravelHistorySection";
import FinancialForm from "../../../components/profile/FinancialForm";

export default function ProfileEditPage() {
    const router = useRouter(); // Initialize router
    const [activeTab, setActiveTab] = useState("bio");

    const tabs = [
        { id: "bio", label: "Bio-Data", icon: User },
        { id: "education", label: "Education", icon: GraduationCap },
        { id: "tests", label: "Language Tests", icon: Globe },
        { id: "travel", label: "Travel History", icon: Plane },
        { id: "finance", label: "Finance", icon: DollarSign },
    ];

    return (
        <div className="bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden transition-all min-h-[800px]">
            {/* Background Decor (Internal) */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl -z-10"></div>
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-600/5 rounded-full blur-3xl -z-10"></div>

            {/* Header with Back Button */}
            <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                <button
                    onClick={() => router.push("/dashboard")} // Ensure this points to where 'UserProfile' is shown
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 hover:text-white text-gray-400 transition-colors"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-wide">Edit Profile</h1>
                    <p className="text-blue-400 text-sm font-medium">Update your details for better AI predictions</p>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Navigation (Tabs) */}
                <div className="w-full md:w-64 shrink-0">
                    <div className="bg-black/20 rounded-2xl p-2 border border-white/5 space-y-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all ${activeTab === tab.id
                                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/20 font-medium"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <tab.icon size={18} />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-black/20 rounded-2xl border border-white/5 shadow-inner min-h-[500px] p-6 text-gray-200">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeTab === "bio" && <BioDataForm />}
                        {activeTab === "education" && <EducationSection />}
                        {activeTab === "tests" && <LanguageTestsSection />}
                        {activeTab === "travel" && <TravelHistorySection />}
                        {activeTab === "finance" && <FinancialForm />}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
