"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "../../services/authService";
import { profileService } from "../../services/profileService";
import { AlertCircle } from "lucide-react";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "auth_required") {
      setAuthError("You need to login to access that page.");
    }
  }, [searchParams]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError(null); // Clear previous errors

    if (!email || !password) {
      alert("Please fill in email and password");
      return;
    }

    setLoading(true);

    try {
      const data = await authService.login({ email, password });

      // Store tokens and role (normalize to lowercase for consistent comparison)
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      const role = (data.role || "student").toLowerCase();
      localStorage.setItem("userRole", role);

      // Admins and agents go directly to their dashboards
      if (role === "admin") {
        router.push("/admin");
        return;
      }
      if (role === "agent") {
        router.push("/agent");
        return;
      }

      // Students: check if onboarding is needed
      try {
        const profile = await profileService.getProfile();
        const alreadyOnboarded = localStorage.getItem("onboarding_complete");
        if (!alreadyOnboarded && !profile.nationality) {
          router.push("/onboarding");
          return;
        }
      } catch {
        // If profile fetch fails, proceed normally
      }

      router.push("/dashboard");

    } catch (error) {
      console.error("Login Error:", error);
      let errorMessage = "Invalid credentials or login failed.";
      try {
        const parsedError = JSON.parse(error.message);
        if (parsedError.detail) {
          errorMessage = parsedError.detail;
        }
      } catch (e) {
        // Fallback
      }
      setAuthError(errorMessage);
    } finally {
      setLoading(false);
    }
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

        <AnimatePresence>
          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              className="w-full mb-6 bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-start gap-3"
            >
              <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={20} />
              <p className="text-red-200 text-sm font-medium">{authError}</p>
            </motion.div>
          )}
        </AnimatePresence>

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
          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold py-3 rounded-xl shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? "Signing In..." : "Sign In"}
        </motion.button>

        <p className="mt-6 text-white/60 text-sm cursor-pointer hover:text-blue-400" onClick={() => router.push("/auth/signup")}>
          Don't have an account? Sign Up
        </p>
      </motion.form>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-white">Loading...</div>}>
      <SignInContent />
    </Suspense>
  );
}
