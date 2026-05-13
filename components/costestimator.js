"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Loader2 } from "lucide-react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import apiClient from "@/app/lib/apiClient";

ChartJS.register(ArcElement, Tooltip, Legend);

// ─── Constants ────────────────────────────────────────────────────────────────

const COUNTRIES = [
  { code: "USA", label: "United States", flag: "🇺🇸" },
  { code: "UK",  label: "United Kingdom", flag: "🇬🇧" },
  { code: "CA",  label: "Canada",         flag: "🇨🇦" },
  { code: "AU",  label: "Australia",      flag: "🇦🇺" },
  { code: "DE",  label: "Germany",        flag: "🇩🇪" },
];

const DEFAULTS = {
  USA: { tuition: "25000", living: "15000", flight: "1200" },
  UK:  { tuition: "18000", living: "12000", flight: "1000" },
  CA:  { tuition: "25000", living: "15000", flight: "1500" },
  AU:  { tuition: "30000", living: "20000", flight: "1200" },
  DE:  { tuition: "500",   living: "11208", flight: "900"  },
};

const fmt = (n) => `$${Number(n || 0).toLocaleString()}`;

const AFFORD_COLOR = {
  "Fully Funded":    { bar: "bg-green-500",  text: "text-green-300",  badge: "bg-green-500/20 border-green-500/30"  },
  "Mostly Funded":   { bar: "bg-blue-500",   text: "text-blue-300",   badge: "bg-blue-500/20 border-blue-500/30"   },
  "Partially Funded":{ bar: "bg-yellow-500", text: "text-yellow-300", badge: "bg-yellow-500/20 border-yellow-500/30"},
  "Underfunded":     { bar: "bg-red-500",    text: "text-red-300",    badge: "bg-red-500/20 border-red-500/30"     },
};

// ─── Program Search Modal ─────────────────────────────────────────────────────

function ProgramModal({ country, onSelect, onClose }) {
  const [query, setQuery]     = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage]       = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const timer                 = useRef(null);
  const loadingMoreRef        = useRef(false);
  const bottomRef             = useRef(null);

  const doSearch = async (q, pg) => {
    if (pg === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await apiClient.get(
        `/api/assessments/programs/search/?q=${encodeURIComponent(q)}&country=${country}&degree_type=Bachelors&page_size=20&page=${pg}`
      );
      const { results: r = [], total = 0, page: p = 1, page_size = 20 } = res.data;
      setResults((prev) => pg === 1 ? r : [...prev, ...r]);
      setHasMore(p * page_size < total);
    } catch { if (pg === 1) setResults([]); }
    finally {
      if (pg === 1) setLoading(false); else setLoadingMore(false);
      loadingMoreRef.current = false;
    }
  };

  useEffect(() => {
    clearTimeout(timer.current);
    if (!query.trim()) { setResults([]); setPage(1); return; }
    timer.current = setTimeout(() => { setPage(1); doSearch(query, 1); }, 400);
    return () => clearTimeout(timer.current);
  }, [query]);

  // Infinite scroll sentinel
  useEffect(() => {
    if (!bottomRef.current || !hasMore) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loadingMoreRef.current) {
        loadingMoreRef.current = true;
        const next = page + 1;
        setPage(next);
        doSearch(query, next);
      }
    }, { threshold: 1 });
    obs.observe(bottomRef.current);
    return () => obs.disconnect();
  }, [hasMore, page, query]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start"
      onClick={onClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#18181b] border-t border-white/10 rounded-t-3xl p-6 flex flex-col"
        style={{ maxHeight: "75vh" }}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-lg">
            Search Programs - {COUNTRIES.find(c => c.code === country)?.flag} {country}
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 hover:text-white transition">
            <X size={14} />
          </button>
        </div>

        {/* Search input */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-4 focus-within:border-white/30 transition">
          <Search size={15} className="text-gray-500 flex-shrink-0" />
          <input
            autoFocus
            className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 outline-none"
            placeholder="Search university or program..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {loading && <Loader2 size={15} className="text-blue-400 animate-spin flex-shrink-0" />}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto rounded-xl">
          {!query.trim() && (
            <p className="text-center text-gray-600 text-sm py-10">Type to search programs in {country}</p>
          )}
          {query.trim() && !loading && results.length === 0 && (
            <p className="text-center text-gray-500 text-sm py-10">No programs found. Try a different search.</p>
          )}
          {results.map((r, i) => (
            <button
              key={r.program_id}
              onClick={() => onSelect(r)}
              className={`w-full text-left px-4 py-4 hover:bg-white/5 transition-colors rounded-xl ${i !== results.length - 1 ? "border-b border-white/5" : ""}`}
            >
              <p className="text-white text-sm font-semibold">{r.university_name}</p>
              <p className="text-gray-400 text-xs mt-0.5">{r.program_name}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-gray-500 text-xs">{r.city}, {r.country}</span>
                {r.tuition_per_year && (
                  <span className="text-xs bg-green-500/10 text-green-300 border border-green-500/20 px-2 py-0.5 rounded-full">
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

          {/* Infinite scroll sentinel */}
          <div ref={bottomRef} className="flex justify-center py-3">
            {loadingMore && <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />}
            {!loadingMore && !hasMore && results.length > 0 && (
              <p className="text-gray-600 text-xs">No more results</p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Editable Field Row ───────────────────────────────────────────────────────

function FieldRow({ icon, label, value, onChange, hint }) {
  return (
    <div>
      <label className="text-gray-400 text-xs mb-1.5 flex items-center gap-1.5">
        <span>{icon}</span> {label}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white font-bold text-lg outline-none focus:border-green-500 transition"
      />
      {hint && <p className="text-gray-600 text-[10px] mt-1">{hint}</p>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CostEstimatorForm() {
  const [country, setCountry]       = useState("USA");
  const [tuition, setTuition]       = useState(DEFAULTS.USA.tuition);
  const [living, setLiving]         = useState(DEFAULTS.USA.living);
  const [flight, setFlight]         = useState(DEFAULTS.USA.flight);
  const [visaFee, setVisaFee]       = useState("535");
  const [insurance, setInsurance]   = useState("1500");
  const [total, setTotal]           = useState(0);

  const [sourceLabel, setSourceLabel]     = useState(null);
  const [insuranceNote, setInsuranceNote] = useState(null);
  const [visaLabel, setVisaLabel]         = useState(null);
  const [affordability, setAffordability] = useState(null);

  const [infoLoading, setInfoLoading]   = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Recalculate total live
  useEffect(() => {
    const t = (parseFloat(tuition) || 0) + (parseFloat(living) || 0) +
              (parseFloat(flight) || 0) + (parseFloat(visaFee) || 0) +
              (parseFloat(insurance) || 0);
    setTotal(t);
  }, [tuition, living, flight, visaFee, insurance]);

  // Fetch country info when country changes
  useEffect(() => {
    const d = DEFAULTS[country] || DEFAULTS.USA;
    setTuition(d.tuition);
    setLiving(d.living);
    setFlight(d.flight);
    setSourceLabel(null);
    setAffordability(null);

    const fetchInfo = async () => {
      setInfoLoading(true);
      try {
        const res = await apiClient.get(`/api/assessments/cost-info/${country}/`);
        const { visa, health_insurance } = res.data;
        setVisaFee(String(visa.total || 0));
        setInsurance(String(health_insurance.annual_cost || 0));
        setInsuranceNote(health_insurance.program_name || null);
        setVisaLabel(visa.visa_type || null);
      } catch {
        // keep defaults silently
      } finally {
        setInfoLoading(false);
      }
    };
    fetchInfo();
  }, [country]);

  // When user selects a program from the modal
  const handleSelectProgram = async (program) => {
    setModalVisible(false);
    try {
      const res = await apiClient.get(
        `/api/assessments/cost/${program.program_id}/?country=${country}`
      );
      const cb = res.data.cost_breakdown;
      if (cb?.tuition?.annual)           setTuition(String(cb.tuition.annual));
      if (cb?.living_expenses?.annual)   setLiving(String(cb.living_expenses.annual));
      if (cb?.visa?.total_visa_fee)      setVisaFee(String(cb.visa.total_visa_fee));
      if (cb?.health_insurance?.annual)  setInsurance(String(cb.health_insurance.annual));
      if (res.data.affordability)        setAffordability(res.data.affordability);
      setSourceLabel(`${program.university_name} — ${program.program_name}`);
    } catch {
      // silently ignore
    }
  };

  // Chart data
  const t = parseFloat(tuition) || 0;
  const l = parseFloat(living) || 0;
  const f = parseFloat(flight) || 0;
  const v = parseFloat(visaFee) || 0;
  const ins = parseFloat(insurance) || 0;

  const chartData = {
    labels: ["Tuition", "Living", "Flight", "Visa", "Insurance"],
    datasets: [{
      data: [t, l, f, v, ins].map(n => n || 0.01), // avoid all-zero chart
      backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"],
      borderWidth: 0,
    }],
  };

  const afford = affordability
    ? AFFORD_COLOR[affordability.status] || AFFORD_COLOR["Underfunded"]
    : null;

  const countryObj = COUNTRIES.find(c => c.code === country);

  return (
    <div className="w-full space-y-6">

      {/* ── TOP: Country + Load button ── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Country selector */}
        <div className="relative">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white pr-8 outline-none cursor-pointer hover:bg-white/10 transition text-sm font-medium"
          >
            {COUNTRIES.map(c => (
              <option key={c.code} value={c.code} className="bg-[#18181b]">
                {c.flag} {c.label}
              </option>
            ))}
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs">▾</span>
        </div>

        {/* Load from Program */}
        <button
          onClick={() => setModalVisible(true)}
          className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 hover:text-white transition"
        >
          {infoLoading
            ? <Loader2 size={14} className="animate-spin text-blue-400" />
            : <Search size={14} />
          }
          Load from a Program
        </button>
      </div>

      {/* Source badge */}
      <AnimatePresence>
        {sourceLabel && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-between bg-blue-500/10 border-l-2 border-blue-500 rounded-r-xl px-4 py-2.5"
          >
            <div>
              <p className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">Loaded from</p>
              <p className="text-blue-200 text-xs mt-0.5">{sourceLabel}</p>
            </div>
            <button onClick={() => { setSourceLabel(null); const d = DEFAULTS[country]; setTuition(d.tuition); setLiving(d.living); }}
              className="text-gray-500 hover:text-white transition ml-4">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* LEFT: Editable fields */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-bold text-base mb-2">💸 Expense Breakdown</h3>

          <FieldRow icon="🎓" label="Annual Tuition Fee"
            value={tuition} onChange={setTuition} />
          <FieldRow icon="🏠" label="Annual Living (Rent + Food)"
            value={living} onChange={setLiving} />
          <FieldRow icon="✈️" label="Flight Tickets (Return)"
            value={flight} onChange={setFlight} />
          <FieldRow icon="📄" label={`Visa Fee${visaLabel ? ` — ${visaLabel}` : ""}`}
            value={visaFee} onChange={setVisaFee} />
          <FieldRow icon="🛡️" label="Health Insurance (Annual)"
            value={insurance} onChange={setInsurance}
            hint={insuranceNote ? `Source: ${insuranceNote}` : null} />

          <p className="text-gray-600 text-xs pt-2">
            All amounts in USD. Edit any field to recalculate instantly.
          </p>
        </div>

        {/* RIGHT: Chart + Total */}
        <div className="flex flex-col gap-5">

          {/* Total card */}
          <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/10 border border-green-500/20 rounded-2xl p-6 text-center">
            <p className="text-gray-400 text-sm mb-1">Estimated Annual Cost</p>
            <p className="text-white text-5xl font-black tracking-tight">{fmt(total)}</p>
            <p className="text-gray-500 text-xs mt-2">Tuition + Living + Visa + Insurance + Flight</p>
          </div>

          {/* Doughnut chart */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 flex flex-col items-center">
            <h4 className="text-gray-400 text-sm font-semibold mb-4 self-start">Cost Distribution</h4>

            <div className="w-52 h-52 relative">
              <Doughnut
                data={chartData}
                options={{
                  cutout: "72%",
                  plugins: { legend: { display: false }, tooltip: {
                    callbacks: {
                      label: (ctx) => ` ${ctx.label}: ${fmt(ctx.raw)}`
                    }
                  }},
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-gray-500 text-[10px]">Total</span>
                <span className="text-white text-lg font-bold">{fmt(total)}</span>
              </div>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-5 w-full">
              {[
                { color: "bg-blue-500",   label: "Tuition",   val: tuition },
                { color: "bg-green-500",  label: "Living",    val: living },
                { color: "bg-yellow-500", label: "Flight",    val: flight },
                { color: "bg-purple-500", label: "Visa",      val: visaFee },
                { color: "bg-red-500",    label: "Insurance", val: insurance },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.color}`} />
                    <span className="text-gray-400 text-xs">{item.label}</span>
                  </div>
                  <span className="text-gray-300 text-xs font-medium">{fmt(item.val)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Affordability card — shown only when loaded from a program */}
          <AnimatePresence>
            {affordability && afford && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white/[0.03] border border-white/10 rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Affordability</p>
                  <span className={`text-xs px-3 py-1 rounded-full border font-bold ${afford.badge} ${afford.text}`}>
                    {affordability.status}
                  </span>
                </div>

                {/* Coverage bar */}
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all ${afford.bar}`}
                    style={{ width: `${Math.min(affordability.coverage_percent, 100)}%` }}
                  />
                </div>
                <p className="text-gray-500 text-xs mb-3">
                  {affordability.coverage_percent}% of total program cost covered
                </p>

                <p className={`text-xs ${afford.text}`}>{affordability.note}</p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* ── MODAL ── */}
      <AnimatePresence>
        {modalVisible && (
          <ProgramModal
            country={country}
            onSelect={handleSelectProgram}
            onClose={() => setModalVisible(false)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}