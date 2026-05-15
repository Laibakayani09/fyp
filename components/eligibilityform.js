"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, AlertTriangle, Bot, ExternalLink } from "lucide-react";
import { assessmentService } from "@/app/services/assessmentService";

// ── Config ────────────────────────────────────────────────────────────────────

const COUNTRIES = [
  { label: "🇺🇸 USA",       value: "USA" },
  { label: "🇬🇧 UK",        value: "UK"  },
  { label: "🇨🇦 Canada",    value: "CA"  },
  { label: "🇦🇺 Australia", value: "AU"  },
  { label: "🇩🇪 Germany",   value: "DE"  },
];

const DEGREES = [
  { label: "🎓 Masters / Post-Grad",    value: "Masters"   },
  { label: "📚 Bachelors / Under-Grad", value: "Bachelors" },
  { label: "🔬 PhD",                   value: "PhD"       },
];

const getEligibilityMeta = (score) =>
  score >= 75 ? { title: "🎉 Eligible",      color: "#4ade80", classes: "border-green-400/50  bg-green-400/10  text-green-400"  } :
  score >= 50 ? { title: "👍 Possible",      color: "#facc15", classes: "border-yellow-400/50 bg-yellow-400/10 text-yellow-400" } :
  score >= 30 ? { title: "⚠️ Reach",         color: "#fb923c", classes: "border-orange-400/50 bg-orange-400/10 text-orange-400" } :
               { title: "❌ Not Eligible",   color: "#f87171", classes: "border-red-400/50    bg-red-400/10    text-red-400"    };

const eligibilityBadge = {
  likely:   "bg-green-500/20  text-green-300  border-green-500/40",
  possible: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  reach:    "bg-orange-500/20 text-orange-300 border-orange-500/40",
  unlikely: "bg-red-500/20    text-red-300    border-red-500/40",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function EligibilityForm() {
  const [country, setCountry]   = useState("USA");
  const [degree, setDegree]     = useState("Masters");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [result, setResult]     = useState(null);

  const checkEligibility = async () => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await assessmentService.runAssessment({
        target_country:     country,
        target_degree_type: degree,
        max_results:        5,
      });
      setResult(data);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const meta  = result ? getEligibilityMeta(result.overall_score) : null;
  const top3  = result?.matches?.slice(0, 3) || [];
  const tips  = result?.missing_factors || [];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">

      {/* ── Form card ── */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-blue-400" />
          <h2 className="text-white font-bold text-lg">Eligibility AI</h2>
        </div>

        {result && (
          <p className="text-gray-400 text-sm">
            Checking admission chances for{" "}
            <span className="text-white font-semibold">{degree}</span> in{" "}
            <span className="text-white font-semibold">
              {COUNTRIES.find(c => c.value === country)?.label || country}
            </span>.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Country */}
          <div className="space-y-1.5">
            <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide">Destination Country</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
            >
              {COUNTRIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Degree */}
          <div className="space-y-1.5">
            <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide">Applying For</label>
            <select
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
            >
              {DEGREES.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={checkEligibility}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-900/30"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing Profile…
            </>
          ) : (
            "Check Eligibility"
          )}
        </button>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-2xl px-4 py-3">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* ── Results ── */}
      <AnimatePresence>
        {result && meta && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Main verdict card */}
            <div className={`border-l-4 rounded-2xl p-5 border ${meta.classes} text-center space-y-1`}
              style={{ borderLeftColor: meta.color }}
            >
              <p className="text-2xl font-bold" style={{ color: meta.color }}>{meta.title}</p>
              <p className="text-white text-base font-semibold tabular-nums">
                {result.overall_score.toFixed(1)}% overall score
              </p>
              <p className="text-gray-400 text-sm">
                Found {result.total_matches_found} matching programs
              </p>
            </div>

            {/* Top 3 matches */}
            {top3.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-white font-bold text-sm">Top Matches</h3>
                {top3.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{m.university_name}</p>
                      <p className="text-gray-400 text-xs mt-0.5 truncate">{m.program_name}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 capitalize ${eligibilityBadge[m.eligibility] || "bg-gray-500/20 text-gray-300 border-gray-500/40"}`}>
                      {m.eligibility}
                    </span>
                    {(m.application_link || m.university_website) && (
                      <a
                        href={m.application_link || m.university_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                      >
                        {m.application_link ? "Apply" : "Website"} <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Improvement tips */}
            {tips.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-white font-bold text-sm flex items-center gap-2">
                  <Lightbulb size={15} className="text-yellow-400" /> How to Improve
                </h3>
                {tips.map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 border-l-2 border-l-yellow-400 rounded-xl px-4 py-3"
                  >
                    <span className="text-base shrink-0">💡</span>
                    <p className="text-yellow-200/80 text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
