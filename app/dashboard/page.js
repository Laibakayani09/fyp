"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  TrendingUp,
  School,
  Clock,
  FileText,
  Activity,
  Bell,
  CheckCircle,
  ArrowRight,
  MessageSquare,
  Calendar,
  Sparkles,
  Zap,
  Target,
  ShieldCheck,
  Plus
} from "lucide-react";

// --- IMPORTS ---
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import UserProfile from "../../components/userprofile";
import SuccessForm from "../../components/successform";
import EligibilityForm from "../../components/eligibilityform";
import DocumentCheckerForm from "../../components/documentchecker";
import CostEstimatorForm from "../../components/costestimator";
import UniversityCompareForm from "../../components/universitycompare";
import VisaTimelineForm from "../../components/visatimeline";
import AIResult from "../../components/airesult";
import ChatBot from "../../components/chatbot";
import HelpSection from "../../components/helpsection";

// --- CHART.JS SETUP ---
import { Line, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

// --- MAIN DASHBOARD COMPONENT ---
export default function DashboardPage() {
  const [selectedModule, setSelectedModule] = useState("Home");
  const [isLoaded, setIsLoaded] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentDate, setCurrentDate] = useState("");
  const [targetCountry, setTargetCountry] = useState("ALL");

  // --- FIX 1: Real document stats ---
  const [docStats, setDocStats] = useState({ verified: 0, total: 0 });

  // --- FIX 2: Real university shortlist count ---
  const [uniCount, setUniCount] = useState(0);

  // Sync state with URL hash on mount and when hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setSelectedModule(decodeURIComponent(hash));
      } else {
        setSelectedModule("Home");
      }
    };

    handleHashChange();
    setIsLoaded(true);

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update URL hash when selected module changes
  useEffect(() => {
    if (isLoaded) {
      if (selectedModule === "Home") {
        window.history.replaceState(null, '', window.location.pathname);
      } else {
        window.location.hash = encodeURIComponent(selectedModule);
      }
    }
  }, [selectedModule, isLoaded]);

  useEffect(() => {
    const date = new Date();
    setCurrentDate(date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }));
  }, []);

  const [currentUser, setCurrentUser] = useState({
    name: "Student",
    avatar: "/default-avatar.png",
    plan: "Global Scholar"
  });

  const [profileReadiness, setProfileReadiness] = useState({
    score: 75,
    nextStep: "Loading next steps..."
  });

  // Fetch the user's profile + documents + assessment history for the Dashboard
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { profileService } = await import("@/app/services/profileService");
        const { documentService } = await import("@/app/services/documentService");
        const { assessmentService } = await import("@/app/services/assessmentService");

        // --- Profile ---
        const profile = await profileService.getProfile();
        if (profile) {
          const userObj = profile.user || {};
          const fullName = profile.first_name
            ? `${profile.first_name} ${profile.last_name || ""}`
            : (userObj.first_name ? `${userObj.first_name} ${userObj.last_name || ""}` : "Student");

          setCurrentUser(prev => ({
            ...prev,
            name: fullName.trim() || "Student",
            avatar: profile.profile_picture || prev.avatar
          }));

          setProfileReadiness({
            score: profile.readiness_score ?? 75,
            nextStep: profile.readiness_next_step ?? "Add your Bank Statement to reach top readiness."
          });

          setTargetCountry(profile.target_country || "ALL");
        }

        // --- FIX 1: Real document stats ---
        try {
          const docs = await documentService.getUserDocuments();
          const docsArray = Array.isArray(docs) ? docs : (docs.results || []);
          const verified = docsArray.filter(d => d.status === "VERIFIED").length;
          setDocStats({ verified, total: docsArray.length });
        } catch {
          // fail silently — keep default 0/0
        }

        // --- FIX 2: Real university shortlist count ---
        try {
          const history = await assessmentService.getHistory();
          const results = history.results || [];
          const totalMatches = results.reduce(
            (sum, a) => sum + (a.total_matches_found || 0), 0
          );
          setUniCount(totalMatches);
        } catch {
          // fail silently — keep default 0
        }

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      }
    };

    fetchDashboardData();
  }, []);

  // --- CHART DATA ---
  const successGraphData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Current"],
    datasets: [{
      label: "Visa Probability",
      data: [60, 65, 72, 78, 87],
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139, 92, 246, 0.2)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#fff",
      pointBorderColor: "#8b5cf6",
      pointRadius: 4,
    }]
  };

  const readinessData = {
    labels: ["Completed", "Remaining"],
    datasets: [{
      data: [profileReadiness.score, 100 - profileReadiness.score],
      backgroundColor: ["#10b981", "rgba(255,255,255,0.1)"],
      borderWidth: 0,
      cutout: "85%",
    }]
  };

  const handleCardClick = (module) => {
    setSelectedModule(module);
  };

  const handleChatSubmit = async (message) => {
    setChatMessages(prev => [...prev, { sender: "user", text: message }]);
  };

  return (
    <div className="flex min-h-screen bg-[#09090b] text-white relative overflow-hidden font-sans selection:bg-purple-500/30">

      {/* Background Glows */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-purple-900/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[150px] pointer-events-none" />

      {/* 1. SIDEBAR */}
      <Sidebar selected={selectedModule} onSelect={setSelectedModule} />

      <div className="flex-1 flex flex-col relative z-10 h-screen">

        {/* 2. NAVBAR */}
        <Navbar onModuleSelect={setSelectedModule} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedModule}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="max-w-7xl mx-auto"
            >

              {/* === HOME DASHBOARD VIEW (BENTO GRID STYLE) === */}
              {selectedModule === "Home" && (
                <div className="space-y-8">

                  {/* HERO SECTION */}
                  <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-gray-300 flex items-center gap-1">
                          <Sparkles size={12} className="text-yellow-400" /> AI Powered Dashboard
                        </span>
                      </div>
                      <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                        Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">{currentUser.name}</span>
                      </h1>
                      <p className="text-white/50 mt-2 text-lg">Your visa application readiness is looking great today!</p>
                    </div>

                    {/* Quick Action Button */}
                    <button
                      onClick={() => handleCardClick("Success Probability")}
                      className="group px-6 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                    >
                      <Zap size={18} className="text-purple-600 group-hover:text-purple-700" /> Check My Chances
                    </button>
                  </div>

                  {/* BENTO GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">

                    {/* 1. VISA HEALTH SCORE */}
                    <div className="md:col-span-1 bg-[#18181b]/80 border border-white/5 p-6 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden group hover:border-white/10 transition">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-500"></div>
                      <h3 className="text-gray-400 font-medium mb-4 flex items-center gap-2"><Activity size={16} /> Profile Readiness</h3>
                      <div className="w-32 h-32 relative">
                        <Doughnut data={readinessData} options={{ cutout: '80%', plugins: { tooltip: { enabled: false }, legend: { display: false } } }} />
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span className="text-3xl font-bold text-white">{profileReadiness.score}%</span>
                          <span className="text-[10px] text-green-400 uppercase font-bold">
                            {profileReadiness.score >= 80 ? "Great" : profileReadiness.score >= 50 ? "Good" : "Needs Work"}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-center text-gray-500 mt-4 px-4 pr-1">
                        {profileReadiness.nextStep}
                      </p>
                    </div>

                    {/* 2. SUCCESS TREND */}
                    <div className="md:col-span-2 lg:col-span-2 bg-[#18181b]/80 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-white/10 transition">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-white">Success Probability</h3>
                          <p className="text-xs text-gray-400">AI prediction based on your recent data</p>
                        </div>
                        <div className="bg-purple-500/10 text-purple-300 px-3 py-1 rounded-lg text-xs font-bold border border-purple-500/20">
                          +15% Growth
                        </div>
                      </div>
                      <div className="h-48 w-full">
                        <Line data={successGraphData} options={{ responsive: true, maintainAspectRatio: false, scales: { x: { display: false }, y: { display: false } }, plugins: { legend: { display: false } } }} />
                      </div>
                    </div>

                    {/* 3. QUICK STATS */}
                    <div className="md:col-span-3 lg:col-span-1 flex flex-col gap-6">
                      {/* --- FIX 2: Real uni count --- */}
                      <div onClick={() => handleCardClick("University Compare")} className="flex-1 bg-gradient-to-br from-blue-900/20 to-blue-900/5 border border-blue-500/20 p-5 rounded-3xl flex items-center gap-4 cursor-pointer hover:scale-[1.02] transition">
                        <div className="p-3 bg-blue-500/20 rounded-2xl text-blue-400"><School size={24} /></div>
                        <div>
                          <h4 className="text-2xl font-bold text-white">{uniCount > 0 ? uniCount : "—"}</h4>
                          <p className="text-xs text-blue-200">Universities Matched</p>
                        </div>
                      </div>
                      {/* --- FIX 1: Real doc stats --- */}
                      <div onClick={() => handleCardClick("Document Checker")} className="flex-1 bg-gradient-to-br from-orange-900/20 to-orange-900/5 border border-orange-500/20 p-5 rounded-3xl flex items-center gap-4 cursor-pointer hover:scale-[1.02] transition">
                        <div className="p-3 bg-orange-500/20 rounded-2xl text-orange-400"><FileText size={24} /></div>
                        <div>
                          <h4 className="text-2xl font-bold text-white">
                            {docStats.total > 0 ? `${docStats.verified}/${docStats.total}` : "—"}
                          </h4>
                          <p className="text-xs text-orange-200">Documents Verified</p>
                        </div>
                      </div>
                    </div>

                    {/* 4. AI INSIGHT CARD — FIX 3: Dynamic country */}
                    <div className="md:col-span-3 bg-gradient-to-r from-[#2e1065] to-[#1e1b4b] border border-white/5 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none"><Sparkles size={120} /></div>
                      <div className="flex gap-4 items-start relative z-10">
                        <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 text-yellow-300">
                          <MessageSquare size={28} />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white mb-1">SmartVisa Insight 💡</h3>
                          <p className="text-indigo-200 text-sm max-w-lg leading-relaxed">
                            {uniCount > 0
                              ? `Based on your profile, we found ${uniCount} matching programs in ${targetCountry !== "ALL" ? targetCountry : "your target country"}. Run an eligibility check to see your top universities and admission chances.`
                              : `Complete your profile to unlock AI-powered university matching and get personalised admission probability scores for ${targetCountry !== "ALL" ? targetCountry : "your target country"}.`
                            }
                          </p>
                        </div>
                      </div>
                      <button onClick={() => setChatOpen(true)} className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-medium transition whitespace-nowrap z-10">
                        Ask AI More
                      </button>
                    </div>

                    {/* 5. NEXT STEPS */}
                    <div className="md:col-span-2 bg-[#18181b]/80 border border-white/5 p-6 rounded-3xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Target size={18} className="text-red-400" /> Priority Actions
                      </h3>
                      <div className="space-y-3">
                        {[
                          { title: "Review SOP Draft", deadline: "Today", bg: "bg-red-500/10", text: "text-red-400" },
                          { title: "Pay Application Fee", deadline: "Tomorrow", bg: "bg-orange-500/10", text: "text-orange-400" },
                          { title: "Book Biometric Slot", deadline: "Dec 20", bg: "bg-green-500/10", text: "text-green-400" }
                        ].map((task, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-black/20 rounded-2xl hover:bg-white/5 transition cursor-pointer group">
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${task.title.includes("SOP") ? "bg-red-500" : "bg-gray-500"}`}></div>
                              <span className="text-sm text-gray-200 group-hover:text-white transition">{task.title}</span>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-lg ${task.bg} ${task.text} font-medium`}>
                              Due: {task.deadline}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 6. SHORTCUTS */}
                    <div className="md:col-span-1 bg-[#18181b]/80 border border-white/5 p-6 rounded-3xl flex flex-col justify-center gap-3">
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Quick Access</h3>
                      {[
                        { name: "Cost Estimator", icon: <Clock size={16} />, click: "Cost Estimator" },
                        { name: "Visa Timeline", icon: <Calendar size={16} />, click: "Visa Timeline" },
                        { name: "Help & Support", icon: <ShieldCheck size={16} />, click: "Help & Support" }
                      ].map((item, i) => (
                        <button
                          key={i}
                          onClick={() => handleCardClick(item.click)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition text-sm text-gray-300 hover:text-white text-left"
                        >
                          {item.icon} {item.name}
                        </button>
                      ))}
                    </div>

                  </div>
                </div>
              )}

              {/* === MODULE VIEW === */}
              {selectedModule !== "Home" && (
                <div className="max-w-6xl mx-auto">
                  <button
                    onClick={() => setSelectedModule("Home")}
                    className="mb-6 flex items-center text-white/50 hover:text-white transition gap-2 text-sm font-medium group"
                  >
                    <div className="p-1 rounded-full bg-white/10 group-hover:bg-white/20 transition"><ArrowRight size={14} className="rotate-180" /></div>
                    Back to Dashboard
                  </button>

                  <div className="bg-[#18181b]/90 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                    <div className="relative z-10 mb-8 border-b border-white/10 pb-6 flex justify-between items-end">
                      <div>
                        <h2 className="text-3xl font-bold text-white">{selectedModule}</h2>
                        <p className="text-gray-400 text-sm mt-1">Advanced AI Analysis & Tools</p>
                      </div>
                      <div className="hidden md:block text-5xl opacity-10">
                        {selectedModule === "Success Probability" ? "📊" :
                          selectedModule === "Cost Estimator" ? "💰" : "🚀"}
                      </div>
                    </div>

                    {/* Module Routing */}
                    {selectedModule === "Profile" && <UserProfile user={currentUser} />}
                    {selectedModule === "Help & Support" && <HelpSection />}
                    {selectedModule === "Success Probability" && <ModuleForm form={SuccessForm} />}
                    {selectedModule === "Eligibility Predictor" && <ModuleForm form={EligibilityForm} />}
                    {selectedModule === "Document Checker" && <ModuleForm form={DocumentCheckerForm} props={{ targetCountry }} />}
                    {selectedModule === "Cost Estimator" && <ModuleForm form={CostEstimatorForm} />}
                    {selectedModule === "University Compare" && <ModuleForm form={UniversityCompareForm} />}
                    {selectedModule === "Visa Timeline" && <ModuleForm form={VisaTimelineForm} />}

                    {prediction && <AIResult result={prediction} />}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

        </main>

        {/* Floating ChatBot */}
        <div className="fixed bottom-6 right-6 z-50">
          <AnimatePresence>
            {chatOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                className="mb-4 w-80 md:w-96 h-[500px] bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
              >
                <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-semibold text-white">SmartVisa AI</span>
                  </div>
                  <button onClick={() => setChatOpen(false)} className="text-white/80 hover:text-white">✕</button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatBot />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setChatOpen(!chatOpen)}
            className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-500/40 border border-white/20"
          >
            {chatOpen ? <ArrowRight size={24} /> : <MessageSquare size={24} />}
          </motion.button>
        </div>

      </div>
    </div>
  );
}

// Helper Component
function ModuleForm({ form: FormComponent, props = {} }) {
  return <FormComponent {...props} />;
}