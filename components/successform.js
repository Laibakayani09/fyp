"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function SuccessForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [gpa, setGpa] = useState("");
  const [testScore, setTestScore] = useState("");
  const [loading, setLoading] = useState(false); // Fake loading ke liye

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // 2 second ka fake wait taaki AI processing real lage
    setTimeout(() => {
      setLoading(false);
      onSubmit({ name, gpa, testScore });
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl w-full max-w-lg mx-auto shadow-2xl"
    >
      <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
        Success Probability
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-gray-400 text-sm mb-2">Student Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
            placeholder="e.g. Noor Fatima"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-400 text-sm mb-2">GPA / CGPA</label>
            <input
              type="number"
              value={gpa}
              onChange={(e) => setGpa(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 outline-none transition-all"
              placeholder="3.5"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-2">IELTS/Test Score</label>
            <input
              type="number"
              value={testScore}
              onChange={(e) => setTestScore(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 outline-none transition-all"
              placeholder="7.5"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all flex justify-center items-center"
        >
          {loading ? (
            <span className="animate-pulse">Analyzing Profile... 🤖</span>
          ) : (
            "Predict My Success 🚀"
          )}
        </button>
      </form>
    </motion.div>
  );
}