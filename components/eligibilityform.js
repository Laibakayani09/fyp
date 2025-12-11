"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Globe, BookOpen, Award, DollarSign } from "lucide-react";

export default function EligibilityForm() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    targetCountry: "Canada",
    education: "Bachelor's",
    ieltsScore: "",
    backlogs: "0",
    budget: "20000" // USD
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const checkEligibility = (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    // Fake AI Processing Delay
    setTimeout(() => {
      // --- MOCK LOGIC (Demo ke liye) ---
      // Real app mein yeh data Python backend par jayega
      const score = parseFloat(formData.ieltsScore);
      let isEligible = true;
      let reasons = [];

      // Logic: Canada ke liye IELTS 6.5+ chahiye
      if (formData.targetCountry === "Canada" && score < 6.5) {
        isEligible = false;
        reasons.push("Canada requires minimum 6.5 IELTS score.");
      }
      
      // Logic: UK ke liye IELTS 6.0+ chahiye
      if (formData.targetCountry === "UK" && score < 6.0) {
        isEligible = false;
        reasons.push("UK Universities require minimum 6.0 IELTS score.");
      }

      // Logic: Backlogs check
      if (parseInt(formData.backlogs) > 5) {
        isEligible = false;
        reasons.push("Too many backlogs (Max 5 allowed for top universities).");
      }

      setResult({
        eligible: isEligible,
        message: isEligible ? "High Probability of Visa Acceptance! 🚀" : "Eligibility Criteria Not Met ⚠️",
        details: reasons.length > 0 ? reasons : ["Your profile looks strong.", "Financials are sufficient."]
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LEFT: Input Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 border border-white/10 p-6 rounded-2xl"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Globe className="text-blue-400"/> Check Your Eligibility
          </h3>

          <form onSubmit={checkEligibility} className="space-y-4">
            
            {/* Country Select */}
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Target Country</label>
              <select 
                name="targetCountry" 
                value={formData.targetCountry}
                onChange={handleChange}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 outline-none"
              >
                <option value="Canada">Canada 🇨🇦</option>
                <option value="UK">United Kingdom 🇬🇧</option>
                <option value="USA">USA 🇺🇸</option>
                <option value="Australia">Australia 🇦🇺</option>
              </select>
            </div>

            {/* Education & IELTS Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Education</label>
                <select 
                  name="education" 
                  value={formData.education}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"
                >
                  <option>High School</option>
                  <option>Bachelor's</option>
                  <option>Master's</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-1 block">IELTS Score</label>
                <input 
                  type="number" 
                  name="ieltsScore"
                  placeholder="e.g. 7.0"
                  step="0.5"
                  value={formData.ieltsScore}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"
                  required
                />
              </div>
            </div>

            {/* Backlogs & Budget Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Backlogs</label>
                <input 
                  type="number" 
                  name="backlogs"
                  value={formData.backlogs}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Budget ($)</label>
                <input 
                  type="number" 
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg"
            >
              {loading ? "Analyzing Profile..." : "Check Eligibility"}
            </button>

          </form>
        </motion.div>

        {/* RIGHT: Result Display */}
        <div className="flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 border border-white/10 p-8 rounded-2xl h-full flex flex-col justify-center items-center text-center relative overflow-hidden"
          >
            {!result ? (
              // Default State
              <div className="opacity-50">
                <div className="w-20 h-20 bg-white/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <BookOpen size={32}/>
                </div>
                <h3 className="text-xl font-semibold text-white">Waiting for Input</h3>
                <p className="text-sm text-gray-400 mt-2">Enter your academic details to see if you qualify for a student visa.</p>
              </div>
            ) : (
              // Result State
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center shadow-2xl
                  ${result.eligible ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                >
                  {result.eligible ? <CheckCircle size={40}/> : <XCircle size={40}/>}
                </div>
                
                <h2 className={`text-2xl font-bold mb-2 ${result.eligible ? "text-green-400" : "text-red-400"}`}>
                  {result.eligible ? "Eligible" : "Not Eligible"}
                </h2>
                
                <p className="text-white font-medium mb-6">{result.message}</p>

                <div className="bg-black/20 rounded-xl p-4 text-left">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-2">Analysis Report:</p>
                  <ul className="space-y-2">
                    {result.details.map((item, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="mt-1 text-blue-400">➤</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {result.eligible && (
                  <button className="mt-6 text-sm text-blue-300 hover:text-white underline">
                    Proceed to Document Checklist →
                  </button>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>

      </div>
    </div>
  );
}