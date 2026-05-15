"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ExternalLink } from "lucide-react";
import apiClient from "@/app/lib/apiClient";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt$ = (n) => (n != null ? `$${Number(n).toLocaleString()}` : "—");

const ELIG_STYLE = {
  likely:   "bg-green-500/20 text-green-300 border-green-500/30",
  possible: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  reach:    "bg-orange-500/20 text-orange-300 border-orange-500/30",
  unlikely: "bg-red-500/20 text-red-300 border-red-500/30",
};

function EligBadge({ e }) {
  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border ${ELIG_STYLE[e] || "bg-white/10 text-gray-400 border-white/10"}`}>
      {e || "—"}
    </span>
  );
}

function cellCls(winner, side) {
  if (!winner || winner === "tie") return "text-gray-200";
  return winner === side ? "text-green-400 font-bold" : "text-red-400";
}

const METRICS = [
  { key: "qs_world_ranking",    label: "Global Rank",      icon: "🏆", cmp: "qs_ranking",       f: (v) => (v ? `#${v}` : "—") },
  { key: "probability_score",   label: "Your Chance",      icon: "📊", cmp: "probability_score", f: (v) => (v != null ? `${v}%` : "—"), elig: true },
  { key: "tuition_per_year",    label: "Tuition / yr",     icon: "🎓", cmp: "tuition_per_year",  f: fmt$ },
  { key: "living_cost_per_year",label: "Living / yr",      icon: "🏠", cmp: "living_cost",       f: fmt$ },
  { key: "first_year_total",    label: "First Year Total", icon: "💵", cmp: "first_year_total",  f: fmt$ },
  { key: "acceptance_rate",     label: "Acceptance Rate",  icon: "🎟️", cmp: "acceptance_rate",   f: (v) => (v != null ? `${v}%` : "—") },
  { key: "ielts_required",      label: "IELTS Required",   icon: "🗣️", cmp: "ielts_required",    f: (v) => (v != null ? String(v) : "—") },
  { key: "post_study_work",     label: "Post-Study Work",  icon: "🛂", cmp: null,                f: (v) => v || "—" },
  { key: "scholarship_label",   label: "Scholarships",     icon: "💰", cmp: "scholarship",       f: (v) => v || "—" },
  { key: "gre_label",           label: "GRE / GMAT",       icon: "📝", cmp: null,                f: (v) => v || "—" },
];

// ─── Dropdown list with infinite scroll ──────────────────────────────────────

function ResultsList({ results, onSelect, loadingMore, hasMore, onScrollEnd }) {
  const bottomRef = useRef(null);

  // IntersectionObserver watches the sentinel div at the bottom
  useEffect(() => {
    if (!bottomRef.current || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) onScrollEnd(); },
      { threshold: 1 }
    );
    observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [hasMore, onScrollEnd, results.length]);

  if (!results.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.15 }}
      className="mt-2 rounded-2xl border border-white/10 bg-[#111113] shadow-2xl overflow-y-auto"
      style={{ maxHeight: "260px" }}
    >
      {results.map((r, i) => (
        <button
          key={r.program_id}
          onMouseDown={(e) => { e.preventDefault(); onSelect(r); }}
          className={`w-full text-left px-5 py-4 hover:bg-white/5 transition-colors ${i !== results.length - 1 ? "border-b border-white/5" : ""}`}
        >
          <p className="text-white text-sm font-semibold leading-tight">{r.university_name}</p>
          <p className="text-gray-400 text-xs mt-0.5">{r.program_name}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-gray-500 text-xs">{r.country}</span>
            {r.tuition_per_year && (
              <span className="text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded-full">
                ${(r.tuition_per_year / 1000).toFixed(0)}k/yr
              </span>
            )}
            {r.qs_ranking && (
              <span className="text-xs bg-yellow-500/10 text-yellow-300 border border-yellow-500/20 px-2 py-0.5 rounded-full">
                QS #{r.qs_ranking}
              </span>
            )}
          </div>
        </button>
      ))}

      {/* Sentinel + loading indicator */}
      <div ref={bottomRef} className="px-5 py-3 flex justify-center">
        {loadingMore && (
          <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        )}
        {!loadingMore && !hasMore && results.length > 0 && (
          <p className="text-gray-600 text-xs">No more results</p>
        )}
      </div>
    </motion.div>
  );
}

// ─── Single Search Panel (A or B) ────────────────────────────────────────────

function SearchPanel({ side, prog, query, setQuery, results, loading, loadingMore, hasMore, onSelect, onClear, onScrollEnd }) {
  const isA    = side === "a";
  const accent = isA ? "focus-within:border-blue-500/60" : "focus-within:border-purple-500/60";
  const tag    = isA ? "PROGRAM  A" : "PROGRAM  B";
  const color  = isA ? "text-blue-400" : "text-purple-400";

  return (
    <div className="flex-1 flex flex-col">
      {/* Label */}
      <p className={`text-[11px] font-black uppercase tracking-[0.2em] mb-3 ${color}`}>{tag}</p>

      {/* Input */}
      <div className={`flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 transition-all ${accent} ${prog ? (isA ? "border-blue-500/40" : "border-purple-500/40") : ""}`}>
        <Search size={16} className="text-gray-500 flex-shrink-0" />
        <input
          className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 outline-none min-w-0"
          placeholder="Search university or program..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading && (
          <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin flex-shrink-0" />
        )}
        {prog && !loading && (
          <button
            onClick={onClear}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 hover:text-white transition flex-shrink-0"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Selected chip */}
      {prog && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-3 px-4 py-3 rounded-xl border ${isA ? "bg-blue-500/10 border-blue-500/30" : "bg-purple-500/10 border-purple-500/30"}`}
        >
          <p className="text-white text-xs font-bold leading-tight">{prog.university_name}</p>
          <p className={`text-xs mt-0.5 ${isA ? "text-blue-300" : "text-purple-300"}`}>{prog.program_name}</p>
        </motion.div>
      )}

      {/* Dropdown results */}
      <AnimatePresence>
        {!prog && <ResultsList results={results} onSelect={onSelect} loadingMore={loadingMore} hasMore={hasMore} onScrollEnd={onScrollEnd} />}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function UniversityCompareForm() {
  const [queryA, setQueryA]       = useState("");
  const [resultsA, setResultsA]   = useState([]);
  const [loadingA, setLoadingA]   = useState(false);
  const [loadingMoreA, setLoadingMoreA] = useState(false);
  const [pageA, setPageA]         = useState(1);
  const [hasMoreA, setHasMoreA]   = useState(false);
  const [progA, setProgA]         = useState(null);
  const timerA                    = useRef(null);

  const [queryB, setQueryB]       = useState("");
  const [resultsB, setResultsB]   = useState([]);
  const [loadingB, setLoadingB]   = useState(false);
  const [loadingMoreB, setLoadingMoreB] = useState(false);
  const [pageB, setPageB]         = useState(1);
  const [hasMoreB, setHasMoreB]   = useState(false);
  const [progB, setProgB]         = useState(null);
  const timerB                    = useRef(null);

  const [comparing, setComparing]     = useState(false);
  const [compareData, setCompareData] = useState(null);
  const [compareError, setCompareError] = useState(null);

  // ── Search helper ──
  const doSearch = async (q, page, side) => {
    const isA = side === "a";
    const setLoading     = isA ? setLoadingA     : setLoadingB;
    const setLoadingMore = isA ? setLoadingMoreA : setLoadingMoreB;
    const setResults     = isA ? setResultsA     : setResultsB;
    const setHasMore     = isA ? setHasMoreA     : setHasMoreB;

    if (page === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await apiClient.get(
        `/api/assessments/programs/search/?q=${encodeURIComponent(q)}&degree_type=Bachelors&page_size=20&page=${page}`
      );
      const { results = [], total = 0, page: pg = 1, page_size = 20 } = res.data;
      setResults((prev) => page === 1 ? results : [...prev, ...results]);
      setHasMore(pg * page_size < total);
    } catch {
      if (page === 1) setResults([]);
    } finally {
      if (page === 1) setLoading(false); else setLoadingMore(false);
    }
  };

  // Debounced search A — new query resets to page 1
  useEffect(() => {
    if (progA) return;
    if (!queryA.trim()) { setResultsA([]); setPageA(1); setHasMoreA(false); return; }
    clearTimeout(timerA.current);
    timerA.current = setTimeout(() => { setPageA(1); doSearch(queryA, 1, "a"); }, 400);
    return () => clearTimeout(timerA.current);
  }, [queryA, progA]);

  // Debounced search B — new query resets to page 1
  useEffect(() => {
    if (progB) return;
    if (!queryB.trim()) { setResultsB([]); setPageB(1); setHasMoreB(false); return; }
    clearTimeout(timerB.current);
    timerB.current = setTimeout(() => { setPageB(1); doSearch(queryB, 1, "b"); }, 400);
    return () => clearTimeout(timerB.current);
  }, [queryB, progB]);

  // Load next page for A
  const loadMoreA = useRef(false);
  const handleScrollEndA = () => {
    if (loadingMoreA || !hasMoreA || loadMoreA.current) return;
    loadMoreA.current = true;
    const next = pageA + 1;
    setPageA(next);
    doSearch(queryA, next, "a").finally(() => { loadMoreA.current = false; });
  };

  // Load next page for B
  const loadMoreB = useRef(false);
  const handleScrollEndB = () => {
    if (loadingMoreB || !hasMoreB || loadMoreB.current) return;
    loadMoreB.current = true;
    const next = pageB + 1;
    setPageB(next);
    doSearch(queryB, next, "b").finally(() => { loadMoreB.current = false; });
  };

  // Auto-compare
  useEffect(() => {
    if (progA && progB) runCompare();
    else { setCompareData(null); setCompareError(null); }
  }, [progA, progB]);

  const runCompare = async () => {
    setComparing(true);
    setCompareError(null);
    setCompareData(null);
    try {
      const res = await apiClient.post("/api/assessments/compare/", {
        program_a_id: progA.program_id,
        program_b_id: progB.program_id,
      });
      setCompareData(res.data);
    } catch (err) {
      const msg = err?.response?.data?.error || err?.response?.data?.detail || err.message;
      setCompareError(msg || "Comparison failed. Please try again.");
    } finally {
      setComparing(false);
    }
  };

  const selectA = (r) => { setProgA(r); setQueryA(`${r.university_name} — ${r.program_name}`); setResultsA([]); };
  const selectB = (r) => { setProgB(r); setQueryB(`${r.university_name} — ${r.program_name}`); setResultsB([]); };
  const clearA  = () => { setProgA(null); setQueryA(""); setResultsA([]); setPageA(1); setHasMoreA(false); setCompareData(null); setCompareError(null); };
  const clearB  = () => { setProgB(null); setQueryB(""); setResultsB([]); setPageB(1); setHasMoreB(false); setCompareData(null); setCompareError(null); };

  return (
    <div className="w-full space-y-6">

      {/* ── PICKER CARD ── */}
      <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8">

        {/* Two panels + VS divider */}
        <div className="flex gap-4 items-start">
          <SearchPanel side="a" prog={progA} query={queryA}
            setQuery={(v) => { setQueryA(v); if (progA) { setProgA(null); setCompareData(null); } }}
            results={resultsA} loading={loadingA} loadingMore={loadingMoreA} hasMore={hasMoreA}
            onSelect={selectA} onClear={clearA} onScrollEnd={handleScrollEndA} />

          {/* VS badge — centred vertically at the input row */}
          <div className="flex-shrink-0 mt-7">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/15 flex items-center justify-center">
              <span className="text-base">⚔️</span>
            </div>
          </div>

          <SearchPanel side="b" prog={progB} query={queryB}
            setQuery={(v) => { setQueryB(v); if (progB) { setProgB(null); setCompareData(null); } }}
            results={resultsB} loading={loadingB} loadingMore={loadingMoreB} hasMore={hasMoreB}
            onSelect={selectB} onClear={clearB} onScrollEnd={handleScrollEndB} />
        </div>

        {/* Bottom hint */}
        {!progA && !progB && (
          <p className="text-center text-gray-600 text-sm mt-6">
            Search and select a program on each side to compare them head-to-head.
          </p>
        )}
        {(progA || progB) && !(progA && progB) && (
          <p className="text-center text-gray-500 text-sm mt-6">
            Now search on the {progA ? "right" : "left"} side to complete your selection.
          </p>
        )}
      </div>

      {/* ── LOADING ── */}
      <AnimatePresence>
        {comparing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Comparing programs against your profile…</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── ERROR ── */}
      <AnimatePresence>
        {compareError && !comparing && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 flex items-center justify-between gap-4">
            <p className="text-red-300 text-sm">{compareError}</p>
            <button onClick={runCompare}
              className="flex-shrink-0 text-xs px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 rounded-xl transition">
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── RESULTS ── */}
      <AnimatePresence>
        {compareData && !comparing && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="space-y-5">

            {/* University header cards */}
            <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
              {/* Card A */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5 text-center flex flex-col items-center gap-2">
                <div className="text-4xl">{compareData.university_a?.flag || "🏛️"}</div>
                <p className="text-white font-bold text-sm leading-snug">{compareData.university_a?.university_name}</p>
                <p className="text-blue-300 text-xs">{compareData.university_a?.program_name}</p>
                <p className="text-gray-500 text-xs">{compareData.university_a?.city}, {compareData.university_a?.country}</p>
                {(compareData.university_a?.application_link || compareData.university_a?.website) && (
                  <a
                    href={compareData.university_a.application_link || compareData.university_a.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                  >
                    {compareData.university_a.application_link ? "Apply Now" : "Visit Website"} <ExternalLink size={11} />
                  </a>
                )}
              </div>

              {/* VS middle */}
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl">⚔️</div>
                <span className="text-gray-600 text-xs font-bold">VS</span>
              </div>

              {/* Card B */}
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-5 text-center flex flex-col items-center gap-2">
                <div className="text-4xl">{compareData.university_b?.flag || "🏛️"}</div>
                <p className="text-white font-bold text-sm leading-snug">{compareData.university_b?.university_name}</p>
                <p className="text-purple-300 text-xs">{compareData.university_b?.program_name}</p>
                <p className="text-gray-500 text-xs">{compareData.university_b?.city}, {compareData.university_b?.country}</p>
                {(compareData.university_b?.application_link || compareData.university_b?.website) && (
                  <a
                    href={compareData.university_b.application_link || compareData.university_b.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
                  >
                    {compareData.university_b.application_link ? "Apply Now" : "Visit Website"} <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>

            {/* Comparison table */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[1.4fr_1fr_1fr] px-5 py-3 bg-white/5 border-b border-white/10">
                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Metric</span>
                <span className="text-blue-300 text-xs font-bold uppercase tracking-wider text-center">Program A</span>
                <span className="text-purple-300 text-xs font-bold uppercase tracking-wider text-center">Program B</span>
              </div>

              {METRICS.map((m, idx) => {
                const va     = compareData.university_a?.[m.key];
                const vb     = compareData.university_b?.[m.key];
                const winner = m.cmp ? (compareData.comparison?.[m.cmp] || "tie") : "tie";

                return (
                  <div key={m.key}
                    className={`grid grid-cols-[1.4fr_1fr_1fr] items-center px-5 py-3.5 ${idx !== METRICS.length - 1 ? "border-b border-white/5" : ""} hover:bg-white/[0.02] transition`}
                  >
                    <span className="text-gray-400 text-xs flex items-center gap-2">
                      <span className="text-base">{m.icon}</span> {m.label}
                    </span>

                    <div className="text-center space-y-1">
                      <span className={`text-sm ${cellCls(winner, "a")}`}>{m.f(va)}</span>
                      {m.elig && <div className="flex justify-center"><EligBadge e={compareData.university_a?.eligibility} /></div>}
                    </div>

                    <div className="text-center space-y-1">
                      <span className={`text-sm ${cellCls(winner, "b")}`}>{m.f(vb)}</span>
                      {m.elig && <div className="flex justify-center"><EligBadge e={compareData.university_b?.eligibility} /></div>}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verdict */}
            {compareData.verdict && (
              <div className="bg-gradient-to-r from-[#1e1b4b] to-[#0f172a] border border-indigo-500/30 rounded-2xl p-6">
                <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">AI Verdict ⚔️</p>
                <p className="text-white text-2xl font-bold mb-4">
                  {compareData.verdict.winner === "tie" ? "It's a Tie 🤝" : `${compareData.verdict.winner_name} wins 🏆`}
                </p>
                <ul className="space-y-2">
                  {(compareData.verdict.reasons || []).map((r, i) => (
                    <li key={i} className="text-indigo-200 text-sm flex items-start gap-2">
                      <span className="text-indigo-400 flex-shrink-0 mt-0.5">›</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Match / Gap reasons */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { u: compareData.university_a, color: "blue" },
                { u: compareData.university_b, color: "purple" },
              ].map(({ u, color }, i) => (
                <div key={i} className={`bg-white/[0.03] border border-${color}-500/20 rounded-2xl p-5`}>
                  <p className={`text-${color}-300 text-xs font-bold mb-3 truncate`}>{u?.university_name}</p>
                  <div className="space-y-2">
                    {(u?.match_reasons || []).map((r, j) => (
                      <p key={`m${j}`} className="text-green-400 text-xs flex items-start gap-2">
                        <span className="flex-shrink-0 font-bold">✓</span> {r}
                      </p>
                    ))}
                    {(u?.gap_reasons || []).map((r, j) => (
                      <p key={`g${j}`} className="text-red-400 text-xs flex items-start gap-2">
                        <span className="flex-shrink-0 font-bold">✗</span> {r}
                      </p>
                    ))}
                    {!u?.match_reasons?.length && !u?.gap_reasons?.length && (
                      <p className="text-gray-600 text-xs">No detailed reasons available.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}