"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, TrendingUp, Lightbulb, AlertTriangle, ExternalLink } from "lucide-react";
import { profileService } from "@/app/services/profileService";
import { assessmentService } from "@/app/services/assessmentService";

// ── Config ────────────────────────────────────────────────────────────────────

const FACTOR_LABELS = {
  gpa:             "Academic (GPA)",
  language:        "Language Test",
  financial:       "Financial",
  backlogs:        "Backlogs",
  visa_history:    "Visa History",
  acceptance_rate: "Acceptance Rate",
};

const DEGREE_NORMALIZE = {
  masters:   "Masters",
  bachelors: "Bachelors",
  phd:       "PhD",
};

const scoreThreshold = (s) =>
  s >= 75 ? { label: "High Chance",     color: "#4ade80", ring: "border-green-400",  text: "text-green-400"  } :
  s >= 50 ? { label: "Moderate Chance", color: "#facc15", ring: "border-yellow-400", text: "text-yellow-400" } :
  s >= 30 ? { label: "Low Chance",      color: "#fb923c", ring: "border-orange-400", text: "text-orange-400" } :
            { label: "High Risk",       color: "#f87171", ring: "border-red-400",    text: "text-red-400"    };

const eligibilityBadge = {
  likely:   "bg-green-500/20  text-green-300  border-green-500/40",
  possible: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  reach:    "bg-orange-500/20 text-orange-300 border-orange-500/40",
  unlikely: "bg-red-500/20    text-red-300    border-red-500/40",
};

const barColor = (v) =>
  v >= 70 ? "bg-green-400" : v >= 40 ? "bg-yellow-400" : "bg-red-400";

// ── Animated counter hook ─────────────────────────────────────────────────────

function useCountUp(target, duration = 1800) {
  const [value, setValue] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (target === 0) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      // ease-out-expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.floor(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return value;
}

// ── Main component ────────────────────────────────────────────────────────────

export default function SuccessForm() {
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [data, setData]       = useState(null);

  const animatedScore = useCountUp(data?.overall_score ?? 0);
  const display       = data ? animatedScore : 0;
  const theme         = scoreThreshold(display);

  const top5      = (data?.matches || []).slice(0, 5);
  const breakdown = data?.score_breakdown || {};

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const profile   = await profileService.getProfile();
      const rawDegree = profile.target_degree_type || "";
      const result    = await assessmentService.runAssessment({
        target_country:     profile.target_country,
        target_degree_type: DEGREE_NORMALIZE[rawDegree.toLowerCase()] || rawDegree,
        max_results:        10,
      });
      setData(result);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // ── Loading ─────────────────────────────────────────────────────────────────

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      <p className="text-gray-400 text-sm animate-pulse">Analyzing your profile…</p>
    </div>
  );

  // ── Error ───────────────────────────────────────────────────────────────────

  if (error) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <AlertTriangle className="text-red-400" size={40} />
      <p className="text-red-400 text-center max-w-sm">{error}</p>
      <button
        onClick={loadData}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors"
      >
        <RefreshCw size={16} /> Retry
      </button>
    </div>
  );

  // ── Result ──────────────────────────────────────────────────────────────────

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Success Probability</h2>
          <p className="text-gray-400 text-sm mt-1">
            {data.total_matches_found} matches from {data.total_programs_evaluated} programs evaluated
          </p>
        </div>
        <button
          onClick={loadData}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors border border-white/10"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Score circle + breakdown side by side on wide screens */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        {/* Score circle */}
        <div className="flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl py-8 px-6">
          <div className={`w-44 h-44 rounded-full border-[10px] ${theme.ring} flex flex-col items-center justify-center bg-black/20 shadow-lg transition-colors duration-700`}>
            <span className={`text-5xl font-bold tabular-nums ${theme.text} transition-colors duration-700`}>
              {display}%
            </span>
            <span className={`text-sm font-semibold mt-1 ${theme.text} transition-colors duration-700`}>
              {theme.label}
            </span>
          </div>
        </div>

        {/* Score breakdown bars */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 space-y-3">
          <h3 className="text-white font-bold text-sm mb-4 flex items-center gap-2">
            <TrendingUp size={15} className="text-blue-400" /> Score Breakdown
          </h3>
          {Object.entries(breakdown).map(([key, val]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-xs">{FACTOR_LABELS[key] || key}</span>
                <span className="text-white text-xs font-bold tabular-nums">{Math.round(val)}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${val}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                  className={`h-full rounded-full ${barColor(val)}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top 5 matches */}
      {top5.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            Top Matches
          </h3>
          {top5.map((m) => (
            <motion.div
              key={m.rank}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: m.rank * 0.05 }}
              className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-4 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-500 text-xs font-bold">#{m.rank}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${eligibilityBadge[m.eligibility] || "bg-gray-500/20 text-gray-300 border-gray-500/40"}`}>
                      {m.eligibility}
                    </span>
                  </div>
                  <p className="text-white font-bold text-sm leading-snug truncate">{m.university_name}</p>
                  <p className="text-gray-400 text-xs mt-0.5 truncate">{m.program_name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-white font-bold text-sm tabular-nums">{m.probability_score}%</p>
                  {m.cost_data?.totals?.first_year_cost && (
                    <p className="text-gray-500 text-xs mt-0.5">
                      ${(m.cost_data.totals.first_year_cost / 1000).toFixed(0)}k / yr
                    </p>
                  )}
                </div>
              </div>
              {m.match_reasons?.[0] && (
                <p className="text-green-400 text-xs mt-2 flex items-center gap-1">
                  <span className="text-green-500">+</span> {m.match_reasons[0]}
                </p>
              )}
              {(m.application_link || m.university_website) && (
                <div className="flex justify-end mt-3 pt-3 border-t border-white/5">
                  <a
                    href={m.application_link || m.university_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                  >
                    {m.application_link ? "Apply Now" : "Visit Website"} <ExternalLink size={11} />
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Improvement tips */}
      {data.missing_factors?.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <Lightbulb size={15} className="text-yellow-400" /> How to Improve
          </h3>
          {data.missing_factors.map((tip, i) => (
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
  );
}
