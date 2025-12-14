"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, User, Lock, Phone, CheckCircle } from "lucide-react";
import { authService } from "../../services/authService";

export default function SignUp() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();

    // 1. Basic Validation
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match! ❌");
      return;
    }

    setLoading(true);

    try {
      // Split Name
      const nameParts = formData.fullName.trim().split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

      const payload = {
        first_name: firstName,
        last_name: lastName || "User", // Fallback if no last name
        email: formData.email,
        phone_number: formData.phone,
        password: formData.password,
      };

      await authService.register(payload);

      // 2. Success Message
      alert("Account Created Successfully! ✅ \nPlease check your email for profile verification before logging in.");

      // 3. Redirect to Sign In Page
      router.push("/auth/signin");
    } catch (error) {
      console.error("Registration Error:", error);
      let errorMessage = "Registration failed. Please try again.";
      try {
        const parsedError = JSON.parse(error.message);
        // Handle Django Rest Framework error format
        const firstKey = Object.keys(parsedError)[0];
        const firstError = parsedError[firstKey];
        if (Array.isArray(firstError)) {
          errorMessage = `${firstKey}: ${firstError[0]}`;
        } else {
          errorMessage = `${firstKey}: ${firstError}`;
        }
      } catch (e) {
        // Fallback
      }
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 md:p-10 shadow-2xl"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-4">
          Join <span className="text-blue-300">SmartVisa</span>
        </h2>
        <p className="text-center text-white/70 mb-8">Create your account to start your journey 🚀</p>

        <form onSubmit={handleSignUp} className="space-y-5">

          {/* Full Name */}
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type="text"
              name="fullName"
              placeholder="Full Name (e.g. Noor Fatima)"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type="email"
              name="email"
              placeholder="Email (e.g. noor@example.com)"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* Phone */}
          <div className="relative">
            <Phone className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type="tel"
              name="phone"
              placeholder="Phone (e.g. +92 300 1234567)"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create Password (min 8 chars)"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl pl-12 pr-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-white/70 hover:text-white"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <CheckCircle className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl pl-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-white/70 mt-6">
          Already have an account?{" "}
          <button onClick={() => router.push("/auth/signin")} className="text-blue-300 font-semibold hover:underline">
            Sign In
          </button>
        </p>
      </motion.div>
    </div>
  );
}