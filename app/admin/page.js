"use client";

import { useState, useEffect } from "react";
import { RefreshCw, Users } from "lucide-react";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, ArcElement,
} from "chart.js";
import { adminService } from "../services/adminService";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, ArcElement
);

const STAT_CARDS = (stats) => [
  { title: "Total Users",      value: stats?.total_users ?? "—",                                    color: "bg-blue-500",   shadow: "shadow-blue-900/20" },
  { title: "Student Profiles", value: stats?.total_profiles ?? "—",                                 color: "bg-yellow-500", shadow: "shadow-yellow-900/20" },
  { title: "Approved",         value: stats?.approved_assessments ?? "—",                           color: "bg-green-500",  shadow: "shadow-green-900/20" },
  { title: "Revenue",          value: stats ? `$${stats.revenue.toLocaleString()}` : "—",           color: "bg-purple-500", shadow: "shadow-purple-900/20" },
];

const TRAFFIC_META = {
  web:      { label: "Web App",      color: "#3b82f6" },
  mobile:   { label: "Mobile App",   color: "#10b981" },
  referral: { label: "Referral",     color: "#f59e0b" },
  social:   { label: "Social Media", color: "#8b5cf6" },
};

const CHART_OPTIONS = {
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: "#9ca3af", font: { size: 12 } } } },
  scales: {
    x: { ticks: { color: "#6b7280" }, grid: { color: "rgba(255,255,255,0.05)" } },
    y: { ticks: { color: "#6b7280", stepSize: 1 }, grid: { color: "rgba(255,255,255,0.05)" }, beginAtZero: true },
  },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await adminService.getStats());
    } catch {
      setError("Failed to load stats. Make sure your account has staff access.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  const signupsChartData = {
    labels: stats?.weekly_signups?.map((d) => d.day) ?? [],
    datasets: [{
      label: "New Signups",
      data: stats?.weekly_signups?.map((d) => d.count) ?? [],
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139,92,246,0.1)",
      tension: 0.4,
      fill: true,
      pointBackgroundColor: "#8b5cf6",
      pointRadius: 4,
    }],
  };

  const trafficChartData = stats?.traffic_sources
    ? {
        labels: Object.keys(stats.traffic_sources).map((k) => TRAFFIC_META[k]?.label ?? k),
        datasets: [{
          data: Object.values(stats.traffic_sources),
          backgroundColor: Object.keys(stats.traffic_sources).map((k) => TRAFFIC_META[k]?.color ?? "#6b7280"),
          borderWidth: 0,
        }],
      }
    : { labels: [], datasets: [] };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={fetchStats}
          disabled={loading}
          className="p-1.5 bg-white/5 rounded-full hover:bg-white/10 transition disabled:opacity-50"
          title="Refresh stats"
        >
          <RefreshCw size={16} className={`text-gray-300 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-4 gap-5">
        {STAT_CARDS(stats).map((card, i) => (
          <div key={i} className={`bg-[#1e293b] border border-white/5 p-5 rounded-2xl flex items-center gap-4 shadow-lg ${card.shadow}`}>
            <div className={`p-3 rounded-xl text-white ${card.color} shadow-lg`}>
              <Users size={20} />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium">{card.title}</p>
              <h3 className="text-2xl font-bold text-white mt-0.5">
                {loading
                  ? <span className="inline-block w-12 h-6 bg-white/10 rounded animate-pulse" />
                  : card.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-[#1e293b] border border-white/5 p-5 rounded-2xl shadow-lg">
          <h3 className="text-sm font-bold mb-4 text-white">New Signups — Last 7 Days</h3>
          {loading ? (
            <div className="h-56 flex items-center justify-center">
              <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="h-56"><Line data={signupsChartData} options={CHART_OPTIONS} /></div>
          )}
        </div>

        <div className="bg-[#1e293b] border border-white/5 p-5 rounded-2xl shadow-lg flex flex-col">
          <h3 className="text-sm font-bold mb-4 text-white">Traffic Sources</h3>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="h-36 w-36 mx-auto">
                <Doughnut
                  data={trafficChartData}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }}
                />
              </div>
              <div className="mt-4 space-y-2">
                {stats?.traffic_sources && Object.entries(stats.traffic_sources).map(([key, count]) => {
                  const meta = TRAFFIC_META[key] ?? { label: key, color: "#6b7280" };
                  const total = Object.values(stats.traffic_sources).reduce((a, b) => a + b, 0);
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={key} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: meta.color }} />
                        <span className="text-gray-300">{meta.label}</span>
                      </div>
                      <span className="text-gray-400">
                        {count} <span className="text-gray-600">({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
