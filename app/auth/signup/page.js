"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, User, Lock, Phone } from "lucide-react";

export default function SignUp() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
      
      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-10 shadow-2xl"
      >
        <h2 className="text-4xl font-bold text-center text-white mb-6">
          Create Your <span className="text-blue-300">SmartVisa</span> Account
        </h2>

        <p className="text-center text-white/70 mb-10">
          Start your journey with our intelligent visa assistant
        </p>

        {/* FORM */}
        <div className="space-y-6">
          
          {/* FULL NAME */}
          <div className="relative">
            <User className="absolute left-4 top-4 text-white/60" size={20} />
            <input
              type="text"
              placeholder="Full Name"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* EMAIL */}
          <div className="relative">
            <Mail className="absolute left-4 top-4 text-white/60" size={20} />
            <input
              type="email"
              placeholder="Email Address"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* PHONE */}
          <div className="relative">
            <Phone className="absolute left-4 top-4 text-white/60" size={20} />
            <input
              type="text"
              placeholder="Phone Number"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* PASSWORD */}
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-white/60" size={20} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl pl-12 pr-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-white/70"
            >
              {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
            </button>
          </div>

          {/* SIGN UP BUTTON */}
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-blue-500 hover:bg-blue-600 transition text-white font-semibold py-3 rounded-xl shadow-lg"
          >
            Create Account
          </button>
        </div>

        {/* SOCIAL SIGNUP */}
        <div className="mt-8">
          <p className="text-center text-white/70 mb-4">Or continue with</p>

          <div className="grid grid-cols-3 gap-4">
            <button className="bg-white/10 border border-white/20 py-3 rounded-xl text-white hover:bg-white/20 transition">
              Google
            </button>
            <button className="bg-white/10 border border-white/20 py-3 rounded-xl text-white hover:bg-white/20 transition">
              Facebook
            </button>
            <button className="bg-white/10 border border-white/20 py-3 rounded-xl text-white hover:bg-white/20 transition">
              Apple
            </button>
          </div>
        </div>

        {/* LOGIN LINK */}
        <p className="text-center text-white/70 mt-8">
          Already have an account?{" "}
          <button
            onClick={() => router.push("/auth/signin")}
            className="text-blue-300 underline"
          >
            Sign In
          </button>
        </p>
      </motion.div>
    </div>
  );
}
