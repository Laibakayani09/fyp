"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  FileText, 
  School, 
  CheckCircle, 
  ArrowRight, 
  Zap,
  Clock,
  DollarSign,
  MessageSquare,
  ShieldCheck,
  Users,
  Star,
  ChevronDown
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    setIsLoggedIn(Boolean(token));
  }, []);

  // ✅ Updated Links: Redirect to Sign In first
  const features = [
    {
      title: "Success Predictor",
      desc: "AI analyzes your profile to predict visa approval chances instantly.",
      icon: <TrendingUp className="text-blue-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "Eligibility Checker",
      desc: "Check if you qualify for Canada, UK, USA, or Australia in seconds.",
      icon: <CheckCircle className="text-green-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "Document OCR Scanner",
      desc: "Upload passport/results & let AI detect errors automatically.",
      icon: <FileText className="text-purple-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "Cost Estimator",
      desc: "Calculate total expenses including tuition, living & hidden fees.",
      icon: <DollarSign className="text-yellow-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "University Compare",
      desc: "Side-by-side comparison of universities, ranking & scholarships.",
      icon: <School className="text-pink-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "Visa Timeline Tracker",
      desc: "Track every step from application submission to visa stamping.",
      icon: <Clock className="text-orange-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
    {
      title: "24/7 AI Chatbot",
      desc: "Get instant answers to visa queries without waiting for agents.",
      icon: <MessageSquare className="text-cyan-400" size={28} />,
      link: "/auth/signin" // 🔒 Protected
    },
  ];

  const stats = [
    { label: "Students Helped", value: "10,000+" },
    { label: "Visa Success Rate", value: "98.5%" },
    { label: "Universities Listed", value: "500+" },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#0A0A0A] text-white overflow-x-hidden selection:bg-blue-500/30 font-sans">
      
      {/* Tech Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

      {/* Ambient Glows */}
      <div className="absolute top-[-100px] left-[-100px] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute top-[40%] right-[-100px] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] animate-pulse"></div>

      {/* --- TOP NAVIGATION --- */}
      <nav className="relative z-50 flex justify-between items-center px-6 md:px-12 py-6 max-w-7xl mx-auto backdrop-blur-sm sticky top-0 border-b border-white/5 bg-[#0A0A0A]/80">
        <div className="text-2xl font-bold flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
           <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-sm shadow-lg shadow-blue-500/20">SV</div>
           <span>Smart<span className="text-blue-400">Visa</span></span>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => router.push(isLoggedIn ? "/dashboard" : "/auth/signin")}
            className="hidden md:block text-gray-300 hover:text-white transition font-medium"
          >
            {isLoggedIn ? "Go to Dashboard" : "Log In"}
          </button>
          <button 
            onClick={() => router.push("/auth/signup")}
            className="px-5 py-2 rounded-full bg-white text-black hover:bg-gray-200 transition text-sm font-bold shadow-[0_0_15px_rgba(255,255,255,0.2)]"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="relative z-10 flex flex-col items-center justify-center px-4 mt-16 md:mt-24 text-center max-w-5xl mx-auto">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-xs font-semibold tracking-wide uppercase mb-6 flex items-center gap-2"
        >
          <Zap size={14} className="fill-blue-300" /> AI-Powered Visa Consultant
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]"
        >
          Your Dream University <br/> 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 animate-gradient">
            Is One Click Away
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-gray-400 max-w-2xl leading-relaxed"
        >
          Use AI to calculate acceptance chances, check documents, and estimate costs. 
          No agents, just data-driven success.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col md:flex-row gap-4"
        >
          <button 
            onClick={() => router.push("/auth/signin")} // 🔒 Protected
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-lg transition-transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30"
          >
            Predict My Success <ArrowRight size={20}/>
          </button>
          <button 
            onClick={() => {
              document.getElementById("features").scrollIntoView({ behavior: "smooth" });
            }}
            className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-bold text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
          >
            View Features
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 grid grid-cols-3 gap-8 md:gap-20 border-t border-white/10 pt-8"
        >
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-white">{s.value}</h3>
              <p className="text-xs md:text-sm text-gray-500 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </motion.div>

      </main>

      {/* --- ALL MODULES GRID --- */}
      <section id="features" className="relative z-10 mt-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Visa Toolkit</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Everything you need, from the first thought of studying abroad to your first day on campus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              onClick={() => router.push(feature.link)} // 🔒 Redirects to Sign In
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.08)" }}
              whileTap={{ scale: 0.98 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm transition-all group cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                {feature.icon}
              </div>
              <div className="w-12 h-12 rounded-xl bg-black/40 flex items-center justify-center mb-6 border border-white/5 group-hover:scale-110 transition-transform shadow-lg">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-100 flex items-center justify-between">
                {feature.title}
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-blue-400"/>
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="relative z-10 mt-32 py-20 bg-gradient-to-b from-transparent to-blue-900/10 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">Your Journey to Success</h2>
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative">
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-500/30 to-transparent -z-10"></div>
            {[
              { title: "Create Profile", icon: <Users/> },
              { title: "Upload Docs", icon: <FileText/> },
              { title: "AI Analysis", icon: <Zap/> },
              { title: "Get Visa", icon: <ShieldCheck/> }
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center bg-[#0A0A0A] p-4 rounded-xl border border-white/10 md:border-none">
                <div className="w-16 h-16 rounded-full bg-gray-900 border-2 border-blue-500/50 flex items-center justify-center text-blue-400 mb-4 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                  {step.icon}
                </div>
                <h4 className="font-bold text-lg">{step.title}</h4>
                <span className="text-xs text-gray-500 mt-1">Step 0{i+1}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="mt-20 border-t border-white/10 bg-black/20 backdrop-blur-md pt-16 pb-8 text-center md:text-left">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-bold mb-4">Smart<span className="text-blue-400">Visa</span></h3>
            <p className="text-gray-400 text-sm max-w-xs">
              The world's first AI-powered student visa consultant. 
              Helping students achieve their study abroad dreams with data accuracy.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Product</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>Features</li>
              <li>Pricing</li>
              <li>Universities</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>Help Center</li>
              <li>Contact Us</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="text-center text-gray-600 text-xs pt-8 border-t border-white/5">
          <p>© {new Date().getFullYear()} SmartVisa AI. Final Year Project.</p>
        </div>
      </footer>

    </div>
  );
}
