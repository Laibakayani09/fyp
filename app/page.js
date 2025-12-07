"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-center items-center overflow-hidden bg-[#0A0A0A]">

      {/* 🌌 Glowing Background Blobs */}
      <div className="absolute top-[-150px] left-[-120px] w-96 h-96 bg-purple-600/25 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-150px] right-[-100px] w-[500px] h-[500px] bg-blue-500/25 rounded-full blur-3xl animate-ping"></div>

      {/* 🌟 Floating Particles */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className="absolute top-1/3 left-16 w-3 h-3 bg-white/30 rounded-full blur-sm"
      />
      <motion.div
        animate={{ y: [0, 25, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="absolute bottom-1/4 right-20 w-5 h-5 bg-white/20 rounded-full blur-md"
      />

      {/* 🪞 Glass Hero Box */}
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative z-10 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl px-10 py-16 text-center max-w-3xl mx-auto"
        style={{ boxShadow: "0 0 60px rgba(0, 150, 255, 0.3)" }}
      >
        {/* Heading */}
        <h1 className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-xl leading-tight">
          Welcome to <span className="text-blue-400">SmartVisa</span>
        </h1>

        {/* Subheading */}
        <p className="text-white/80 mt-6 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto drop-shadow-sm">
          Your intelligent assistant for visa applications, success prediction,
          document checking, and university comparison.  
          <br />Make your entire study abroad journey simpler, faster, and smarter.
        </p>

        {/* CTA Button */}
        <motion.button
          whileHover={{ scale: 1.08, boxShadow: "0 0 20px rgba(0,123,255,0.6)" }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/auth/signin")}
          className="mt-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg px-12 py-4 rounded-full shadow-xl hover:shadow-2xl transition-all"
        >
          Get Started
        </motion.button>

        {/* Sign In */}
        <div className="mt-6 flex justify-center gap-2 text-white/70 text-sm md:text-base">
          <span>Already have an account?</span>
          <button
            onClick={() => router.push("/auth/signin")}
            className="text-blue-300 font-semibold underline hover:text-blue-400 transition"
          >
            Sign In
          </button>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="absolute bottom-4 text-center text-white/50 text-sm">
        © {new Date().getFullYear()} SmartVisa. All rights reserved.
      </footer>
    </div>
  );
}
