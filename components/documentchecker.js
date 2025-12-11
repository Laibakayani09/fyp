"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, CheckCircle, XCircle, AlertTriangle, ScanLine, Loader2 } from "lucide-react";

export default function DocumentCheckerForm() {
  // Documents List with State
  const [documents, setDocuments] = useState([
    { id: 1, name: "Passport (Front Page)", status: "pending", feedback: "Required for identity verification." },
    { id: 2, name: "Academic Transcripts", status: "pending", feedback: "Latest degree or marksheets." },
    { id: 3, name: "IELTS / TOEFL Score", status: "pending", feedback: "Proof of English proficiency." },
    { id: 4, name: "Bank Statement", status: "pending", feedback: "Proof of financial funds (last 6 months)." },
  ]);

  const [scanningId, setScanningId] = useState(null);

  // Fake Upload & Scan Handler
  const handleUpload = (id) => {
    // 1. Start Scanning
    setScanningId(id);
    
    setTimeout(() => {
      setDocuments((prevDocs) => 
        prevDocs.map((doc) => {
          if (doc.id === id) {
            // Mock Logic: Verify mostly, but show warning for Bank Statement for demo fun
            const isSuccess = doc.id !== 4; 
            
            return {
              ...doc,
              status: isSuccess ? "verified" : "warning",
              feedback: isSuccess 
                ? "Scan Successful! Data extracted clearly." 
                : "Warning: Image slightly blurry. Please ensure numbers are visible.",
              extractedData: isSuccess ? (doc.id === 1 ? "Valid till: 2029" : "Score: 7.5") : null
            };
          }
          return doc;
        })
      );
      // 2. Stop Scanning
      setScanningId(null);
    }, 2500); // 2.5 seconds scanning delay
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: Instructions & Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-6 rounded-3xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <ScanLine /> AI Document Scanner
            </h3>
            <p className="text-white/80 text-sm">
              Our AI checks your documents for blurriness, validity, and missing information instantly.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
            <h4 className="text-white font-semibold mb-4">Overall Status</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Verified</span>
                <span className="text-green-400 font-bold">{documents.filter(d => d.status === "verified").length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Pending</span>
                <span className="text-yellow-400 font-bold">{documents.filter(d => d.status === "pending").length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Issues</span>
                <span className="text-red-400 font-bold">{documents.filter(d => d.status === "warning").length}</span>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-6 w-full bg-black/30 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-green-500 h-full transition-all duration-500"
                style={{ width: `${(documents.filter(d => d.status === "verified").length / documents.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* RIGHT: Upload List */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-4"
        >
          {documents.map((doc) => (
            <div 
              key={doc.id} 
              className={`p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden group
                ${doc.status === "verified" ? "bg-green-500/10 border-green-500/30" : 
                  doc.status === "warning" ? "bg-red-500/10 border-red-500/30" : 
                  "bg-white/5 border-white/10 hover:border-white/20"}
              `}
            >
              {/* Scan Animation Line */}
              {scanningId === doc.id && (
                <motion.div 
                  initial={{ top: 0 }}
                  animate={{ top: "100%" }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="absolute left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_#3b82f6] z-10"
                />
              )}

              <div className="flex items-start justify-between relative z-0">
                
                {/* Icon & Details */}
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0
                    ${doc.status === "verified" ? "bg-green-500 text-white" : "bg-black/30 text-gray-400"}
                  `}>
                    {doc.status === "verified" ? <CheckCircle size={24}/> : <FileText size={24}/>}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">{doc.name}</h4>
                    <p className={`text-sm mt-1 ${
                      doc.status === "verified" ? "text-green-400" : 
                      doc.status === "warning" ? "text-red-400" : "text-gray-400"
                    }`}>
                      {scanningId === doc.id ? "Analyzing with OCR..." : doc.feedback}
                    </p>
                    
                    {/* Extracted Data Badge */}
                    {doc.extractedData && (
                      <div className="mt-2 inline-flex items-center gap-1 bg-black/20 px-2 py-1 rounded text-xs text-blue-300 border border-blue-500/20">
                        <ScanLine size={10}/> Data: {doc.extractedData}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <div>
                  {doc.status === "pending" || doc.status === "warning" ? (
                    <label className={`cursor-pointer px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition shadow-lg
                      ${scanningId === doc.id ? "bg-gray-600 text-gray-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}
                    `}>
                      {scanningId === doc.id ? <Loader2 className="animate-spin" size={16}/> : <UploadCloud size={16}/>}
                      {scanningId === doc.id ? "Scanning" : "Upload"}
                      <input 
                        type="file" 
                        className="hidden" 
                        disabled={scanningId === doc.id}
                        onChange={() => handleUpload(doc.id)}
                      />
                    </label>
                  ) : (
                    <button className="text-gray-400 hover:text-white p-2" title="Re-upload">
                      <ScanLine size={20}/>
                    </button>
                  )}
                </div>

              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </div>
  );
}