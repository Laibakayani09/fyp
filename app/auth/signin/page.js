"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignIn = (e) => {
    e.preventDefault();
    if (email && password) {
      alert(`Welcome back, ${email}!`);
      router.push("/dashboard");
    } else {
      alert("Please enter both email and password.");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0A0A0A] overflow-hidden px-6">
      
      {/* 🌌 Floating neon blobs */}
      <div className="absolute top-[-120px] left-[-80px] w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-120px] right-[-80px] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl animate-ping"></div>
      
      {/* 🌟 Floating small particles */}
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className="absolute top-1/3 left-16 w-3 h-3 bg-white/30 rounded-full blur-sm"
      />
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="absolute bottom-1/4 right-20 w-5 h-5 bg-white/20 rounded-full blur-md"
      />

      {/* 🪞 Glass Form Box */}
      <motion.form
        onSubmit={handleSignIn}
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9 }}
        className="relative z-10 w-full max-w-md bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center"
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-white drop-shadow-lg mb-8">
          Sign In
        </h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold py-3 rounded-xl shadow-xl hover:shadow-2xl transition-all"
        >
          Sign In
        </motion.button>

        <div className="mt-6 flex justify-between w-full text-white/60 text-sm">
          <button type="button" className="underline hover:text-blue-400 transition">
            Forgot Password?
          </button>
          <button
            type="button"
            onClick={() => router.push("/auth/signup")}
            className="underline hover:text-blue-400 transition"
          >
            Sign Up
          </button>
        </div>
      </motion.form>

      {/* Footer */}
      <footer className="absolute bottom-4 text-center text-white/50 text-sm w-full">
        © {new Date().getFullYear()} SmartVisa. All rights reserved.
      </footer>
    </div>
  );
}
