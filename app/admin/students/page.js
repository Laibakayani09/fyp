"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Users, CheckCircle, AlertCircle, Clock, Search } from "lucide-react";
import { adminService } from "../../services/adminService";

const AVATAR_COLORS = [
  { bg: "bg-blue-500/20",    text: "text-blue-400"    },
  { bg: "bg-purple-500/20",  text: "text-purple-400"  },
  { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  { bg: "bg-amber-500/20",   text: "text-amber-400"   },
  { bg: "bg-pink-500/20",    text: "text-pink-400"    },
];

function avatarColor(name = "") {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

function getInitials(name = "") {
  return name.split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase() || "?";
}

const STATUS_MAP = {
  visa_approved: { label: "Visa Approved", cls: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" },
  in_review:     { label: "In Review",     cls: "bg-amber-500/15  text-amber-400  border border-amber-500/30"  },
  in_progress:   { label: "In Progress",   cls: "bg-blue-500/15   text-blue-400   border border-blue-500/30"   },
  incomplete:    { label: "Incomplete",    cls: "bg-red-500/15    text-red-400    border border-red-500/30"    },
};

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.incomplete;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>
      {s.label}
    </span>
  );
}

function countByStatus(students) {
  return students.reduce(
    (acc, s) => { acc[s.status] = (acc[s.status] || 0) + 1; return acc; },
    { visa_approved: 0, in_review: 0, in_progress: 0, incomplete: 0 }
  );
}

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchStudents = async (searchVal = search, countryVal = countryFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getStudents({ search: searchVal, country: countryVal });
      setStudents(Array.isArray(data) ? data : data.results ?? []);
    } catch {
      setError("Failed to load students. Make sure your account has staff access.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchStudents(search, countryFilter), 400);
    return () => clearTimeout(t);
  }, [search, countryFilter]);

  const counts = useMemo(() => countByStatus(students), [students]);

  const filtered = useMemo(() => {
    if (!statusFilter) return students;
    return students.filter((s) => s.status === statusFilter);
  }, [students, statusFilter]);

  const uniqueCountries = useMemo(() => {
    const set = new Set(students.map((s) => s.target_country).filter(Boolean));
    return [...set].sort();
  }, [students]);

  const statCards = [
    { label: "Total Students", value: students.length,                          color: "text-blue-400",    icon: <Users size={14} />       },
    { label: "Visa Approved",   value: counts.visa_approved,                    color: "text-emerald-400", icon: <CheckCircle size={14} /> },
    { label: "In Progress",     value: counts.in_review + counts.in_progress,   color: "text-amber-400",   icon: <Clock size={14} />       },
    { label: "Need Help",       value: counts.incomplete,                        color: "text-red-400",     icon: <AlertCircle size={14} /> },
  ];

  return (
    <div className="space-y-5">
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map((c) => (
          <div key={c.label} className="bg-[#1e293b] border border-white/5 rounded-2xl p-4">
            <div className={`text-2xl font-bold ${c.color}`}>
              {loading
                ? <span className="inline-block w-10 h-6 bg-white/10 rounded animate-pulse" />
                : c.value}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
              {c.icon} {c.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2 bg-[#1e293b] border border-white/5 rounded-xl px-3 py-2">
          <Search size={15} className="text-gray-500 flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 outline-none"
          />
        </div>
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="bg-[#1e293b] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-300 outline-none focus:border-purple-500 transition"
        >
          <option value="">All countries</option>
          {uniqueCountries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#1e293b] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-300 outline-none focus:border-purple-500 transition"
        >
          <option value="">All statuses</option>
          <option value="visa_approved">Visa Approved</option>
          <option value="in_review">In Review</option>
          <option value="in_progress">In Progress</option>
          <option value="incomplete">Incomplete</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#1e293b] border border-white/5 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_80px] gap-4 px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-white/5">
          <span>Student</span>
          <span>Target</span>
          <span>Readiness</span>
          <span>Status</span>
          <span className="text-right">Action</span>
        </div>

        {error && <div className="px-5 py-4 text-sm text-red-400">{error}</div>}

        {!loading && !error && filtered.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-gray-500">
            {students.length === 0 ? "No students found." : "No students match your filter."}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && filtered.map((s) => {
          const color = avatarColor(s.display_name);
          return (
            <div
              key={s.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_80px] gap-4 px-5 py-3.5 items-center border-b border-white/5 last:border-0 hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-semibold ${color.bg} ${color.text}`}>
                  {getInitials(s.display_name)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{s.display_name}</p>
                  <p className="text-xs text-gray-500 truncate">{s.email}</p>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-sm text-gray-200 truncate">{s.target_country ?? "—"}</p>
                <p className="text-xs text-gray-500 truncate">{s.target_degree_type ?? "—"}</p>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded-full"
                      style={{ width: `${s.readiness_score ?? 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-9 text-right">{s.readiness_score ?? 0}%</span>
                </div>
              </div>

              <div><StatusBadge status={s.status} /></div>

              <div className="text-right">
                <button
                  onClick={() => router.push(`/admin/students/${s.id}`)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-300 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition"
                >
                  View
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
