"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { School, Check, X, Trophy, MapPin, DollarSign, Users, ArrowRight } from "lucide-react";

export default function UniversityCompareForm() {
  const [selectedUnis, setSelectedUnis] = useState([]);
  const [isComparing, setIsComparing] = useState(false);

  // --- 1. Dummy Database of Universities ---
  const universities = [
    { id: 1, name: "University of Toronto", country: "Canada", rank: "#21", fees: "$45,000", acceptance: "43%", visaChance: "High" },
    { id: 2, name: "University of British Columbia", country: "Canada", rank: "#34", fees: "$38,000", acceptance: "52%", visaChance: "Medium" },
    { id: 3, name: "Oxford University", country: "UK", rank: "#5", fees: "£32,000", acceptance: "17%", visaChance: "High" },
    { id: 4, name: "University of Melbourne", country: "Australia", rank: "#33", fees: "AUD 42,000", acceptance: "70%", visaChance: "High" },
    { id: 5, name: "Harvard University", country: "USA", rank: "#1", fees: "$55,000", acceptance: "4%", visaChance: "Low" },
  ];

  const toggleSelection = (uniId) => {
    if (selectedUnis.includes(uniId)) {
      setSelectedUnis(selectedUnis.filter(id => id !== uniId));
    } else {
      if (selectedUnis.length < 3) {
        setSelectedUnis([...selectedUnis, uniId]);
      } else {
        alert("You can compare max 3 universities");
      }
    }
  };

  const handleCompare = () => {
    if (selectedUnis.length < 2) {
      alert("Please select at least 2 universities to compare.");
      return;
    }
    setIsComparing(true);
  };

  const resetComparison = () => {
    setIsComparing(false);
    setSelectedUnis([]);
  };

  // Get details of selected universities
  const comparedData = universities.filter(u => selectedUnis.includes(u.id));

  return (
    <div className="w-full max-w-6xl mx-auto">
      
      {!isComparing ? (
        /* --- SELECTION VIEW --- */
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 p-8 rounded-3xl"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <School className="text-pink-400"/> Select Universities
              </h3>
              <p className="text-gray-400 text-sm">Choose up to 3 universities to compare side-by-side.</p>
            </div>
            <span className="bg-blue-600/20 text-blue-300 px-4 py-1 rounded-full text-sm font-medium">
              Selected: {selectedUnis.length} / 3
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {universities.map((uni) => (
              <div 
                key={uni.id}
                onClick={() => toggleSelection(uni.id)}
                className={`cursor-pointer p-4 rounded-xl border transition-all relative overflow-hidden group
                  ${selectedUnis.includes(uni.id) 
                    ? "bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]" 
                    : "bg-black/20 border-white/5 hover:border-white/20"}
                `}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white group-hover:text-blue-300 transition">{uni.name}</h4>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <MapPin size={12}/> {uni.country}
                    </p>
                  </div>
                  {selectedUnis.includes(uni.id) && (
                    <div className="bg-blue-500 rounded-full p-1 text-white">
                      <Check size={14} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={handleCompare}
            className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex justify-center items-center gap-2"
          >
            Compare Now <ArrowRight size={20}/>
          </button>
        </motion.div>
      ) : (
        /* --- COMPARISON TABLE VIEW --- */
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="overflow-x-auto"
        >
          <button onClick={resetComparison} className="mb-6 text-gray-400 hover:text-white flex items-center gap-2 transition">
            ← Back to Selection
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {comparedData.map((uni, index) => (
              <div key={uni.id} className="bg-white/5 border border-white/10 rounded-3xl p-6 relative hover:bg-white/10 transition duration-300 flex flex-col h-full">
                
                {/* Winner Badge Logic (Just for visual fun) */}
                {index === 0 && (
                  <div className="absolute top-0 right-0 bg-yellow-500/20 text-yellow-300 text-xs px-3 py-1 rounded-bl-xl border-l border-b border-yellow-500/30 flex items-center gap-1">
                    <Trophy size={12}/> Top Pick
                  </div>
                )}

                <div className="w-16 h-16 bg-gradient-to-br from-gray-700 to-black rounded-xl mb-4 flex items-center justify-center text-2xl border border-white/10 shadow-lg">
                  🏛️
                </div>
                
                <h3 className="text-xl font-bold text-white mb-1">{uni.name}</h3>
                <p className="text-gray-400 text-sm mb-6 flex items-center gap-1"><MapPin size={14}/> {uni.country}</p>

                <div className="space-y-4 flex-1">
                  <ComparisonRow label="Global Rank" value={uni.rank} icon={<Trophy size={16} className="text-yellow-400"/>} />
                  <ComparisonRow label="Annual Fees" value={uni.fees} icon={<DollarSign size={16} className="text-green-400"/>} />
                  <ComparisonRow label="Acceptance Rate" value={uni.acceptance} icon={<Users size={16} className="text-blue-400"/>} />
                  
                  {/* Visa Probability Badge */}
                  <div className="bg-black/30 rounded-xl p-3 flex justify-between items-center border border-white/5">
                    <span className="text-gray-400 text-xs">Visa Probability</span>
                    <span className={`text-sm font-bold px-2 py-0.5 rounded-md 
                      ${uni.visaChance === 'High' ? 'bg-green-500/20 text-green-400' : 
                        uni.visaChance === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                      {uni.visaChance}
                    </span>
                  </div>
                </div>

                <button className="w-full mt-6 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-sm transition">
                  View Full Details
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

    </div>
  );
}

// Helper Component for Rows
function ComparisonRow({ label, value, icon }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5">
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        {icon} {label}
      </div>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}