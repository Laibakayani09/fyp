"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { authService } from "../../services/authService";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const uid = searchParams.get("uid");
    const token = searchParams.get("token");

    const [status, setStatus] = useState("verifying"); // verifying, success, error
    const [message, setMessage] = useState("Verifying your email...");

    useEffect(() => {
        if (!uid || !token) {
            setStatus("error");
            setMessage("Invalid verification link.");
            return;
        }

        const verify = async () => {
            try {
                await authService.verifyEmail(uid, token);
                setStatus("success");
                setMessage("Email verified successfully! Redirecting to login...");
                setTimeout(() => {
                    router.push("/auth/signin");
                }, 3000);
            } catch (error) {
                console.error("Verification error:", error);
                setStatus("error");
                setMessage("Verification failed. Link may be invalid or expired.");
            }
        };

        verify();
    }, [uid, token, router]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 md:p-10 shadow-2xl flex flex-col items-center text-center"
        >
            {status === "verifying" && (
                <>
                    <Loader2 className="animate-spin text-blue-400 mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-white mb-2">Verifying</h2>
                    <p className="text-white/70">{message}</p>
                </>
            )}
            {status === "success" && (
                <>
                    <CheckCircle className="text-green-400 mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-white mb-2">Success!</h2>
                    <p className="text-white/70">{message}</p>
                </>
            )}
            {status === "error" && (
                <>
                    <XCircle className="text-red-400 mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-white mb-2">Error</h2>
                    <p className="text-white/70">{message}</p>
                    <button
                        onClick={() => router.push("/auth/signin")}
                        className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"
                    >
                        Go to Sign In
                    </button>
                </>
            )}
        </motion.div>
    );
}

export default function VerifyEmailPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
            <Suspense fallback={<div className="text-white">Loading...</div>}>
                <VerifyEmailContent />
            </Suspense>
        </div>
    );
}
