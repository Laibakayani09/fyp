"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, User, Lock, Phone, CheckCircle, AlertCircle, Check, X } from "lucide-react";
import { authService } from "../../services/authService";
import StatusModal from "@/components/StatusModal";

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Capture UTM params from URL (e.g. ?utm_source=facebook&utm_medium=social)
  const utmSource   = searchParams.get("utm_source")   || "";
  const utmMedium   = searchParams.get("utm_medium")   || "";
  const utmCampaign = searchParams.get("utm_campaign") || "";



  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  // Password Strength State
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  useEffect(() => {
    const pwd = formData.password;
    setPasswordCriteria({
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd)
    });
  }, [formData.password]);

  const isPasswordStrong = Object.values(passwordCriteria).every(Boolean);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);

    // 1. Basic Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (!isPasswordStrong) {
      setError("Please ensure your password meets all strength requirements.");
      return;
    }

    setLoading(true);

    try {
      // Split Name
      const nameParts = formData.fullName.trim().split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

      const payload = {
        first_name:   firstName,
        last_name:    lastName || "User",
        email:        formData.email,
        phone_number: formData.phone,
        password:     formData.password,
        utm_source:   utmSource,
        utm_medium:   utmMedium,
        utm_campaign: utmCampaign,
      };

      await authService.register(payload);

      // 2. Success Interaction
      setShowSuccessModal(true);

    } catch (error) {
      console.error("Registration Error:", error);
      let errorMessage = "Registration failed. Please try again.";
      try {
        const parsedError = JSON.parse(error.message);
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
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.push("/auth/signin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4 py-8">

      {/* Success Modal */}
      <StatusModal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          router.push("/auth/signin");
        }}
        title="Check Your Email 📬"
        message={`A verification link has been sent to ${formData.email}. Please check your inbox and click the link to verify your account before signing in.`}
        type="success"
        buttonText="Got it"
      />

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

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -20, height: 0 }}
                className="w-full bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-start gap-3"
              >
                <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={20} />
                <p className="text-red-200 text-sm font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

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
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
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

          {/* Password Strength Indicator */}
          <AnimatePresence>
            {(isPasswordFocused || formData.password.length > 0) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white/5 rounded-xl p-3 grid grid-cols-2 gap-2"
              >
                <PasswordRequirement met={passwordCriteria.length} text="At least 8 chars" />
                <PasswordRequirement met={passwordCriteria.upper} text="Uppercase letter" />
                <PasswordRequirement met={passwordCriteria.lower} text="Lowercase letter" />
                <PasswordRequirement met={passwordCriteria.number} text="Number" />
                <PasswordRequirement met={passwordCriteria.special} text="Special char" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Confirm Password */}
          <div className="relative">
            <CheckCircle className="absolute left-4 top-3.5 text-white/60" size={20} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={`w-full bg-white/10 border ${formData.confirmPassword && formData.password !== formData.confirmPassword ? "border-red-500" : "border-white/20"} text-white placeholder-white/40 rounded-xl pl-12 pr-12 py-3 focus:ring-2 focus:ring-blue-400 focus:outline-none`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-3 text-white/70 hover:text-white"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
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

function PasswordRequirement({ met, text }) {
  return (
    <div className={`flex items-center gap-2 text-xs ${met ? "text-green-400" : "text-white/50"}`}>
      {met ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-white/30" />}
      <span>{text}</span>
    </div>
  );
}

export default function SignUp() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-white">Loading...</div>}>
      <SignUpContent />
    </Suspense>
  );
}