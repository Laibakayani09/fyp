"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, CheckCircle, XCircle, AlertTriangle, ScanLine, Loader2 } from "lucide-react";
import { documentService } from "@/app/services/documentService";

export default function DocumentCheckerForm() {
  const [documents, setDocuments] = useState([]);
  const [scanningId, setScanningId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Definitions & User Documents
  const fetchData = async () => {
    try {
      const [defs, userDocs] = await Promise.all([
        documentService.getDefinitions(),
        documentService.getUserDocuments()
      ]);

      // Merge backend data into UI state
      const mergedDocs = (defs || []).map(def => {
        const userDoc = (userDocs || []).find(d => d.document_name === def.name);

        // Determine status and feedback based on backend data
        let status = 'pending'; // Default UI state (gray/waiting)
        let feedback = def.description || "Required for verification.";
        let extractedData = null;

        if (userDoc) {
          if (userDoc.ai_status === 'PROCESSING') {
            status = 'processing';
            feedback = "AI Authenticity Check in Progress...";
          } else if (userDoc.ai_status === 'FAILED') {
            status = 'warning';
            feedback = userDoc.ai_rejection_reason || "AI Verification failed. Please ensure the document is clear and matches requirements.";
          } else if (userDoc.ai_status === 'PASSED' || userDoc.status === 'VERIFIED') {
            status = 'verified';
            feedback = "AI Verified Successfully.";

            // Format Extracted Data nicely
            if (userDoc.ai_extracted_data) {
              const keys = Object.keys(userDoc.ai_extracted_data);
              if (keys.length > 0) {
                extractedData = keys.map(k => `${k}: ${userDoc.ai_extracted_data[k]}`).join(" | ");
              }
            } else if (userDoc.issue_date) {
              extractedData = `Issued: ${userDoc.issue_date}`;
            }
          } else if (userDoc.status === 'REJECTED') {
            status = 'warning'; // UI uses 'warning' (red) for issues
            feedback = userDoc.rejection_reason || "Document rejected. Please re-upload.";
          } else if (userDoc.status === 'PENDING') {
            status = 'pending';
            feedback = "Awaiting manual review.";
          }
        }

        return {
          id: def.slug, // Use slug as ID
          name: def.name,
          status: status,
          feedback: feedback,
          extractedData: extractedData,
          isMissing: !userDoc,
          backendStatus: userDoc?.ai_status || userDoc?.status || 'MISSING', // Keep raw status
          docUrl: userDoc?.file
        };
      });

      setDocuments(mergedDocs);
    } catch (error) {
      console.error("Failed to load documents", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Poll for AI Processing Updates
  useEffect(() => {
    // Check if any document is currently in PROCESSING state
    const hasProcessingDocs = documents.some(doc => doc.backendStatus === 'PROCESSING');

    let intervalId;
    if (hasProcessingDocs) {
      // Poll every 3 seconds to get the latest AI verification status
      intervalId = setInterval(() => {
        fetchData();
      }, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [documents]);

  // Handle File Upload
  const handleUpload = async (slug, e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Start Scanning Animation
    setScanningId(slug);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('definition_slug', slug);

    try {
      // 2. Perform Upload
      await documentService.uploadDocument(formData);

      // 3. Refresh Data (Simulate scanning delay for effect)
      setTimeout(async () => {
        await fetchData();
        setScanningId(null);
      }, 1500); // 1.5s delay to show off animation

    } catch (error) {
      console.error("Upload failed", error);
      setScanningId(null);
      alert("Upload failed. Please try again.");
    }
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;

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
                <span>In Review</span>
                <span className="text-yellow-400 font-bold">{documents.filter(d => d.backendStatus === "PENDING").length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Action Needed</span>
                <span className="text-red-400 font-bold">{documents.filter(d => d.status === "warning").length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Missing</span>
                <span className="text-gray-200 font-bold">{documents.filter(d => d.backendStatus === "MISSING").length}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-6 w-full bg-black/30 h-2 rounded-full overflow-hidden">
              <div
                className="bg-green-500 h-full transition-all duration-500"
                style={{ width: `${(documents.length > 0 ? documents.filter(d => d.status === "verified").length / documents.length * 100 : 0)}%` }}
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
                    doc.status === "processing" ? "bg-blue-500/10 border-blue-500/50" :
                      "bg-white/5 border-white/10 hover:border-white/20"}
              `}
            >
              {/* Scan Animation Line */}
              {(scanningId === doc.id || doc.status === "processing") && (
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
                    ${doc.status === "verified" ? "bg-green-500 text-white" :
                      doc.status === "processing" ? "bg-blue-500 text-white animate-pulse" :
                        "bg-black/30 text-gray-400"}
                  `}>
                    {doc.status === "verified" ? <CheckCircle size={24} /> :
                      doc.status === "processing" ? <ScanLine size={24} /> :
                        <FileText size={24} />}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">{doc.name}</h4>
                    <p className={`text-sm mt-1 ${doc.status === "verified" ? "text-green-400" :
                      doc.status === "warning" ? "text-red-400" :
                        doc.status === "processing" ? "text-blue-400 font-medium" :
                          "text-gray-400"
                      }`}>
                      {scanningId === doc.id || doc.status === "processing" ? "AI Analyzing Authenticity..." : doc.feedback}
                    </p>

                    {/* Link to view if uploaded */}
                    {doc.docUrl && (
                      <a href={doc.docUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline mt-1 block">
                        View Uploaded File
                      </a>
                    )}

                    {/* Extracted Data Badge */}
                    {doc.extractedData && (
                      <div className="mt-2 inline-flex items-center gap-1 bg-black/20 px-2 py-1 rounded text-xs text-blue-300 border border-blue-500/20">
                        <ScanLine size={10} /> Data: {doc.extractedData}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <div>
                  {doc.status !== "verified" && doc.status !== "pending_review" ? (
                    <label className={`cursor-pointer px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition shadow-lg
                      ${scanningId === doc.id ? "bg-gray-600 text-gray-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}
                    `}>
                      {scanningId === doc.id ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />}
                      {scanningId === doc.id ? "Processing" : (doc.backendStatus === 'MISSING' || doc.backendStatus === 'REJECTED' ? "Upload" : "Update")}
                      <input
                        type="file"
                        className="hidden"
                        disabled={scanningId === doc.id}
                        onChange={(e) => handleUpload(doc.id, e)}
                      />
                    </label>
                  ) : (
                    <button className="text-gray-400 hover:text-white p-2" title="Re-upload">
                      {/* Optional: Allow re-upload even if verified */}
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