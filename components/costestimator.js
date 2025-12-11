"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, Plane, BookOpen, Home, CreditCard, RefreshCw } from "lucide-react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

// Chart.js register (Zaroori hai graph ke liye)
ChartJS.register(ArcElement, Tooltip, Legend);

export default function CostEstimatorForm() {
  const [loading, setLoading] = useState(false);
  const [totalCost, setTotalCost] = useState(0);
  const [breakdown, setBreakdown] = useState(null);

  const [formData, setFormData] = useState({
    tuitionFee: "",
    livingCost: "",
    duration: "12", // Months
    visaFee: "500",
    flightCost: "1200",
    insurance: "600"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const calculateCost = (e) => {
    e.preventDefault();
    setLoading(true);

    // Fake Calculation Delay
    setTimeout(() => {
      const tuition = parseFloat(formData.tuitionFee) || 0;
      const living = (parseFloat(formData.livingCost) || 0) * parseInt(formData.duration);
      const visa = parseFloat(formData.visaFee) || 0;
      const flight = parseFloat(formData.flightCost) || 0;
      const insurance = parseFloat(formData.insurance) || 0;

      const total = tuition + living + visa + flight + insurance;

      setTotalCost(total);
      setBreakdown({ tuition, living, visa, flight, insurance });
      setLoading(false);
    }, 1500);
  };

  // Graph Data
  const chartData = {
    labels: ["Tuition", "Living", "Visa", "Flight", "Insurance"],
    datasets: [
      {
        data: breakdown 
          ? [breakdown.tuition, breakdown.living, breakdown.visa, breakdown.flight, breakdown.insurance] 
          : [1, 1, 1, 1, 1], // Placeholder
        backgroundColor: [
          "#3b82f6", // Blue (Tuition)
          "#10b981", // Green (Living)
          "#f59e0b", // Yellow (Visa)
          "#ef4444", // Red (Flight)
          "#8b5cf6", // Purple (Insurance)
        ],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LEFT: Input Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 border border-white/10 p-6 rounded-2xl"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <DollarSign className="text-green-400"/> Estimate Your Expenses
          </h3>

          <form onSubmit={calculateCost} className="space-y-4">
            
            {/* Tuition Fee */}
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Annual Tuition Fee ($)</label>
              <div className="relative">
                <BookOpen size={18} className="absolute left-3 top-3.5 text-gray-500"/>
                <input 
                  type="number" 
                  name="tuitionFee" 
                  placeholder="e.g. 15000"
                  value={formData.tuitionFee}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 p-3 text-white outline-none focus:border-green-500"
                  required
                />
              </div>
            </div>

            {/* Living Cost & Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Monthly Living ($)</label>
                <div className="relative">
                  <Home size={18} className="absolute left-3 top-3.5 text-gray-500"/>
                  <input 
                    type="number" 
                    name="livingCost" 
                    placeholder="e.g. 1000"
                    value={formData.livingCost}
                    onChange={handleChange}
                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 p-3 text-white outline-none focus:border-green-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Duration (Months)</label>
                <select 
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"
                >
                  <option value="6">6 Months</option>
                  <option value="12">1 Year</option>
                  <option value="24">2 Years</option>
                  <option value="36">3 Years</option>
                  <option value="48">4 Years</option>
                </select>
              </div>
            </div>

            {/* Other Costs */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Visa Fee ($)</label>
                <input 
                  type="number" 
                  name="visaFee" 
                  value={formData.visaFee}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-2 text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Flight ($)</label>
                <input 
                  type="number" 
                  name="flightCost" 
                  value={formData.flightCost}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-2 text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Insurance ($)</label>
                <input 
                  type="number" 
                  name="insurance" 
                  value={formData.insurance}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-2 text-white text-sm outline-none"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex justify-center items-center gap-2"
            >
              {loading ? <RefreshCw className="animate-spin"/> : "Calculate Total Cost"}
            </button>

          </form>
        </motion.div>

        {/* RIGHT: Result Graph */}
        <div className="flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 border border-white/10 p-8 rounded-2xl h-full flex flex-col items-center relative overflow-hidden"
          >
            <h3 className="text-lg font-semibold text-gray-300 mb-6 self-start">Expense Breakdown</h3>
            
            {/* Chart Container */}
            <div className="w-64 h-64 relative">
              <Doughnut 
                data={chartData} 
                options={{ 
                  cutout: '70%', 
                  plugins: { legend: { display: false } } 
                }} 
              />
              {/* Total Text Center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-gray-400 text-sm">Total Estimate</span>
                <span className="text-2xl font-bold text-white">
                  ${totalCost.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-8 w-full">
              <div className="flex items-center gap-2 text-sm text-gray-300"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Tuition</div>
              <div className="flex items-center gap-2 text-sm text-gray-300"><div className="w-3 h-3 rounded-full bg-green-500"></div> Living</div>
              <div className="flex items-center gap-2 text-sm text-gray-300"><div className="w-3 h-3 rounded-full bg-yellow-500"></div> Visa</div>
              <div className="flex items-center gap-2 text-sm text-gray-300"><div className="w-3 h-3 rounded-full bg-red-500"></div> Flight</div>
            </div>

          </motion.div>
        </div>

      </div>
    </div>
  );
}