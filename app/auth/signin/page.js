"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    console.log("Sign In button clicked!"); // Check Console

    if (!email || !password) {
      alert("Please fill in email and password");
      return;
    }

    setLoading(true);

    // Thoda wait taaki user ko lage process ho raha hai
    setTimeout(() => {
      console.log("Redirecting to dashboard...");
      
      // ✅ Method 1: Hard Reload (Sabse powerful tarika)
      window.location.href = "/dashboard";
      
      // Agar upar wala na chale toh Method 2 try karein (uncomment karke)
      // router.push("/dashboard");
    }, 1000);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0A0A0A] overflow-hidden px-6">
      
      <div className="absolute top-[-120px] left-[-80px] w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
      
      <motion.form
        onSubmit={handleSignIn}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center"
      >
        <h2 className="text-3xl font-extrabold text-white mb-8">Sign In</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold py-3 rounded-xl shadow-xl transition-all"
        >
          {loading ? "Redirecting..." : "Sign In"}
        </motion.button>

        <p className="mt-6 text-white/60 text-sm cursor-pointer hover:text-blue-400" onClick={() => router.push("/auth/signup")}>
           Don't have an account? Sign Up
        </p>
      </motion.form>
    </div>
  );
}