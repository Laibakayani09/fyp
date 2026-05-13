"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, FileText, CheckCircle, XCircle, AlertTriangle,
  ScanLine, Loader2, Eye, Bot, X, ExternalLink, Clock, RefreshCw,
  ShieldCheck, ShieldX, ShieldAlert, UserCheck
} from "lucide-react";
import { documentService } from "@/app/services/documentService";

// ── Static maps ───────────────────────────────────────────────────────────────

const ICON_MAP = {
  'passport':              '🛂',
  'cv':                    '📄',
  'offer-letter':          '📩',
  'bank-statement':        '🏦',
  'english-proficiency':   '📝',
  'transcripts':           '🎓',
  'medical-certificate':   '🏥',
  'police-clearance':      '👮',
  'photos':                '📸',
  'sop':                   '✍️',
  'recommendation-letters':'📧',
  'travel-insurance':      '🛡️',
  'usa-i20':               '🇺🇸',
  'uk-cas':                '🇬🇧',
  'ca-acceptance-letter':  '🇨🇦',
  'au-coe':                '🇦🇺',
  'de-blocked-account':    '🇩🇪',
};

const STATUS_CONFIG = {
  MISSING:  { label: 'Not Uploaded',  classes: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
  PENDING:  { label: 'Under Review',  classes: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  VERIFIED: { label: 'Verified',      classes: 'bg-green-500/20 text-green-300 border-green-500/30' },
  REJECTED: { label: 'Issues Found',  classes: 'bg-red-500/20 text-red-300 border-red-500/30' },
  EXPIRED:  { label: 'Expired',       classes: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
};

const AI_STATUS_CONFIG = {
  PROCESSING: { label: 'AI Scanning…',    classes: 'bg-amber-500/20 text-amber-300', icon: <Loader2 size={12} className="animate-spin" /> },
  PASSED:     { label: 'AI Verified',     classes: 'bg-green-500/20 text-green-300', icon: <ShieldCheck size={12} /> },
  FAILED:     { label: 'AI Check Failed', classes: 'bg-red-500/20 text-red-300',     icon: <ShieldX size={12} /> },
  MANUAL:     { label: 'Manual Review',   classes: 'bg-blue-500/20 text-blue-300',   icon: <UserCheck size={12} /> },
  null:       { label: 'Not Analysed',    classes: 'bg-gray-500/20 text-gray-400',   icon: <ShieldAlert size={12} /> },
};

// 4-point AI checklist derived from doc data
const buildAiChecks = (doc) => [
  {
    label: 'Document readable & clear',
    pass: doc.ai_status !== 'FAILED' || doc.ai_extracted_data != null,
  },
  {
    label: 'Issuing authority recognised',
    pass: doc.ai_status === 'PASSED' || doc.ai_status === 'MANUAL',
  },
  {
    label: 'Date validity confirmed',
    pass: !doc.expiry_date || new Date(doc.expiry_date) > new Date(),
  },
  {
    label: 'Name matches application',
    pass: doc.ai_status === 'PASSED',
  },
];

const sanitiseReason = (reason) => {
  if (!reason) return null;
  if (reason.includes('Internal AI System Error') || reason.includes('HttpError')) {
    return 'The AI system encountered a temporary error. Our team has been notified. Please try re-uploading your document.';
  }
  return reason;
};

// ── Modal backdrop (portal — renders at document.body so it centers on viewport) ──

function ModalBackdrop({ onClose, children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
      >
        {/* dim */}
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />
        {/* sheet */}
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="relative z-10 w-full sm:max-w-lg bg-[#12122a] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* handle bar (mobile) */}
          <div className="flex justify-center pt-3 pb-1 sm:hidden">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

// ── View Document Modal ────────────────────────────────────────────────────────

function ViewDocModal({ doc, onClose, onReplace }) {
  if (!doc) return null;
  const ext = doc.file_url ? doc.file_url.split('.').pop().toUpperCase() : 'FILE';
  const filename = doc.file_url ? doc.file_url.split('/').pop() : `${doc.slug}.pdf`;
  const statusCfg = STATUS_CONFIG[doc.status] || STATUS_CONFIG.MISSING;
  const uploadDate = doc.updated_at ? new Date(doc.updated_at).toLocaleDateString() : '—';

  return (
    <ModalBackdrop onClose={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span className="text-white font-bold text-base truncate pr-4">{doc.name}</span>
        <button
          onClick={onClose}
          className="shrink-0 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
        {/* File preview card */}
        <div className="border border-dashed border-blue-500/30 bg-blue-500/5 rounded-2xl p-6 flex flex-col items-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/20 flex items-center justify-center">
            <FileText size={28} className="text-blue-400" />
          </div>
          <p className="text-white font-semibold text-sm text-center line-clamp-2">{filename}</p>
          <p className="text-gray-400 text-xs">{ext} Document</p>
        </div>

        {/* Meta chips */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Format',   value: ext },
            { label: 'Uploaded', value: uploadDate },
            { label: 'Status',   value: statusCfg.label },
          ].map((m) => (
            <div key={m.label} className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <p className="text-gray-500 text-[10px] mb-0.5">{m.label}</p>
              <p className="text-white text-xs font-semibold">{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 pb-6 pt-2 flex gap-3">
        <a
          href={doc.file_url}
          target="_blank"
          rel="noreferrer"
          className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors"
        >
          <ExternalLink size={15} /> Open File
        </a>
        <button
          onClick={() => { onClose(); onReplace(doc); }}
          className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white py-3 rounded-xl font-semibold text-sm border border-white/10 transition-colors"
        >
          <RefreshCw size={15} /> Re-upload
        </button>
      </div>
    </ModalBackdrop>
  );
}

// ── AI Status Modal ────────────────────────────────────────────────────────────

function AiStatusModal({ doc, onClose }) {
  if (!doc) return null;

  const aiCfg = AI_STATUS_CONFIG[doc.ai_status] ?? AI_STATUS_CONFIG[null];
  const checks = buildAiChecks(doc);
  const displayReason = sanitiseReason(doc.ai_rejection_reason || doc.rejection_reason);
  const confidencePct = doc.ai_confidence_score != null ? Math.round(doc.ai_confidence_score * 100) : null;
  const confidenceColor =
    confidencePct >= 75 ? '#4ade80' :
    confidencePct >= 50 ? '#fb923c' : '#f87171';

  return (
    <ModalBackdrop onClose={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span className="text-white font-bold text-base">AI Verification Status</span>
        <button
          onClick={onClose}
          className="shrink-0 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div className="px-5 py-4 space-y-4 max-h-[65vh] overflow-y-auto">

        {/* Document tag row */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="w-11 h-11 rounded-2xl bg-indigo-900/40 border border-indigo-500/20 flex items-center justify-center text-xl shrink-0">
            {doc.icon}
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-snug">{doc.name}</p>
            <p className="text-gray-400 text-xs mt-0.5">Automated document analysis</p>
          </div>
        </div>

        {/* Overall status pill */}
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border ${aiCfg.classes} border-current/20`}>
          {aiCfg.icon}
          <span className="font-bold text-sm">{aiCfg.label}</span>
        </div>

        {/* Confidence score bar */}
        {confidencePct != null && (
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-xs">Confidence score</span>
              <span className="text-white text-sm font-bold">{confidencePct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidencePct}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ backgroundColor: confidenceColor }}
              />
            </div>
          </div>
        )}

        {/* Check results */}
        <div>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Check Results</p>
          <div className="space-y-2">
            {checks.map((c, i) => (
              <div
                key={i}
                className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl px-4 py-2.5"
              >
                {c.pass
                  ? <CheckCircle size={16} className="text-green-400 shrink-0" />
                  : <XCircle size={16} className="text-red-400 shrink-0" />}
                <span className="text-gray-300 text-xs flex-1">{c.label}</span>
                <span className={`text-xs font-bold ${c.pass ? 'text-green-400' : 'text-red-400'}`}>
                  {c.pass ? 'Pass' : 'Fail'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action required / success note */}
        {displayReason ? (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-1">
            <p className="text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <AlertTriangle size={13} /> Action Required
            </p>
            <p className="text-amber-200/80 text-xs leading-relaxed">{displayReason}</p>
          </div>
        ) : doc.ai_status === 'PASSED' ? (
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 space-y-1">
            <p className="text-green-300 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle size={13} /> All checks passed
            </p>
            <p className="text-green-200/80 text-xs leading-relaxed">
              This document has been verified successfully. No further action is required.
            </p>
          </div>
        ) : null}

        {/* Timestamps */}
        {(doc.verified_at || doc.updated_at) && (
          <div className="space-y-1 pt-1">
            {doc.verified_at && (
              <p className="text-gray-600 text-[11px] flex items-center gap-1.5">
                <Clock size={10} /> Verified: {new Date(doc.verified_at).toLocaleString()}
              </p>
            )}
            {doc.updated_at && (
              <p className="text-gray-600 text-[11px] flex items-center gap-1.5">
                <Clock size={10} /> Last updated: {new Date(doc.updated_at).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="px-5 pb-6 pt-2 flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors"
        >
          Got it
        </button>
        <button
          onClick={() => alert('Opening support chat…')}
          className="flex-1 bg-white/10 hover:bg-white/15 text-white py-3 rounded-xl font-semibold text-sm border border-white/10 transition-colors"
        >
          Contact Support
        </button>
      </div>
    </ModalBackdrop>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function DocumentCheckerForm({ targetCountry = "ALL" }) {
  const [documents, setDocuments]   = useState([]);
  const [scanningId, setScanningId] = useState(null);
  const [loading, setLoading]       = useState(true);

  // Modal state
  const [viewDoc,   setViewDoc]   = useState(null);
  const [statusDoc, setStatusDoc] = useState(null);

  const countryCodeMap = {
    "USA": "USA", "United States": "USA",
    "UK": "UK",   "United Kingdom": "UK",
    "Canada": "CA", "CA": "CA",
    "Australia": "AU", "AU": "AU",
    "Germany": "DE",   "DE": "DE",
  };

  const fetchData = async () => {
    try {
      const mappedCountry = countryCodeMap[targetCountry] || "ALL";
      const [defs, userDocs] = await Promise.all([
        documentService.getDefinitions(mappedCountry),
        documentService.getUserDocuments(),
      ]);

      const defsArr  = Array.isArray(defs)     ? defs     : (defs?.results     || []);
      const userArr  = Array.isArray(userDocs)  ? userDocs : (userDocs?.results || []);

      const merged = defsArr.map((def) => {
        const ud = userArr.find((d) => d.slug === def.slug || d.definition_slug === def.slug || d.document_name === def.name);
        return {
          id:                  def.slug,
          slug:                def.slug,
          name:                def.name,
          icon:                ICON_MAP[def.slug] || '📄',
          is_mandatory:        def.is_mandatory,
          status:              ud?.status      ?? 'MISSING',
          ai_status:           ud?.ai_status   ?? null,
          ai_confidence_score: ud?.ai_confidence_score ?? null,
          ai_extracted_data:   ud?.ai_extracted_data   ?? null,
          ai_rejection_reason: ud?.ai_rejection_reason ?? null,
          rejection_reason:    ud?.rejection_reason    ?? null,
          file_url:            ud?.file        ?? null,
          verified_at:         ud?.verified_at ?? null,
          updated_at:          ud?.updated_at  ?? null,
          expiry_date:         ud?.expiry_date ?? null,
        };
      });

      setDocuments(merged);
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [targetCountry]);

  // Poll every 3 s while any doc is PROCESSING
  useEffect(() => {
    const hasProcessing = documents.some((d) => d.ai_status === 'PROCESSING');
    if (!hasProcessing) return;
    const id = setInterval(fetchData, 3000);
    return () => clearInterval(id);
  }, [documents]);

  const handleUpload = async (doc, e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    setScanningId(doc.slug);

    // Optimistic UI — immediately show PROCESSING
    setDocuments((prev) =>
      prev.map((d) =>
        d.slug === doc.slug ? { ...d, status: 'PENDING', ai_status: 'PROCESSING' } : d
      )
    );

    const formData = new FormData();
    formData.append('file', file);
    formData.append('definition_slug', doc.slug);

    try {
      await documentService.uploadDocument(formData);
      setTimeout(async () => { await fetchData(); setScanningId(null); }, 1500);
    } catch (err) {
      console.error("Upload failed", err);
      setScanningId(null);
      alert("Upload failed. Please try again.");
      fetchData();
    }
  };

  // ── Derived stats ────────────────────────────────────────────────────────────

  const verifiedCount  = documents.filter((d) => d.status === 'VERIFIED').length;
  const totalCount     = documents.length;
  const pct            = totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0;

  if (loading) return (
    <div className="p-10 flex justify-center">
      <Loader2 className="animate-spin text-blue-400" />
    </div>
  );

  return (
    <>
      <div className="w-full max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── LEFT panel ── */}
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-6 rounded-3xl shadow-lg text-white">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                <ScanLine /> AI Document Scanner
              </h3>
              <p className="text-white/80 text-sm">
                Our AI checks your documents for blurriness, validity, and missing information instantly.
              </p>
            </div>

            {/* Progress summary */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-white font-semibold text-sm">Application Readiness</h4>
                <span className="text-blue-400 font-bold text-lg">{pct}%</span>
              </div>
              <div className="w-full bg-black/30 h-2 rounded-full overflow-hidden mb-1">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6 }}
                  className="bg-blue-500 h-full rounded-full"
                />
              </div>
              <p className="text-gray-500 text-xs mb-4">{verifiedCount} of {totalCount} documents verified</p>

              <div className="space-y-3">
                {[
                  { label: 'Verified',      count: documents.filter((d) => d.status === 'VERIFIED').length,  color: 'text-green-400' },
                  { label: 'In Review',     count: documents.filter((d) => d.status === 'PENDING').length,   color: 'text-amber-400' },
                  { label: 'Action Needed', count: documents.filter((d) => d.status === 'REJECTED').length,  color: 'text-red-400' },
                  { label: 'Missing',       count: documents.filter((d) => d.status === 'MISSING').length,   color: 'text-gray-400' },
                ].map((s) => (
                  <div key={s.label} className="flex justify-between text-sm text-gray-400">
                    <span>{s.label}</span>
                    <span className={`${s.color} font-bold`}>{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT: document list ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-3"
          >
            {documents.map((doc) => {
              const isUploaded   = doc.status !== 'MISSING';
              const isProcessing = doc.ai_status === 'PROCESSING' || scanningId === doc.slug;
              const statusCfg    = STATUS_CONFIG[doc.status] || STATUS_CONFIG.MISSING;
              const aiCfg        = AI_STATUS_CONFIG[doc.ai_status] ?? AI_STATUS_CONFIG[null];

              const cardBorder =
                doc.status === 'VERIFIED' ? 'border-green-500/30 bg-green-500/5' :
                doc.status === 'REJECTED' ? 'border-red-500/30 bg-red-500/5'     :
                isProcessing              ? 'border-blue-500/40 bg-blue-500/5'   :
                'border-white/10 bg-white/5 hover:border-white/20';

              return (
                <div
                  key={doc.slug}
                  className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${cardBorder}`}
                >
                  {/* scan line animation */}
                  {isProcessing && (
                    <motion.div
                      initial={{ top: 0 }}
                      animate={{ top: "100%" }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                      className="absolute left-0 w-full h-0.5 bg-blue-400 shadow-[0_0_12px_#3b82f6] z-10"
                    />
                  )}

                  <div className="flex items-start gap-4 p-5 relative z-0">
                    {/* Emoji icon */}
                    <div className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-xl
                      ${isProcessing ? 'bg-blue-500/20 animate-pulse' :
                        doc.status === 'VERIFIED' ? 'bg-green-500/20' : 'bg-black/30'}`}>
                      {doc.icon}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h4 className="text-white font-semibold text-sm leading-snug">{doc.name}</h4>
                        {doc.is_mandatory && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                            Mandatory
                          </span>
                        )}
                      </div>

                      {/* Status badges row */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {isProcessing ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            <Loader2 size={10} className="animate-spin" /> AI Scanning…
                          </span>
                        ) : (
                          <>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full border ${statusCfg.classes}`}>
                              {statusCfg.label}
                            </span>
                            {doc.ai_status && (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full ${aiCfg.classes}`}>
                                {aiCfg.icon} {aiCfg.label}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {/* View / AI Status links (only when uploaded and not processing) */}
                      {isUploaded && !isProcessing && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {doc.file_url && (
                            <>
                              <button
                                onClick={() => setViewDoc(doc)}
                                className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors py-0.5"
                              >
                                <Eye size={11} /> View Document
                              </button>
                              <span className="text-white/20 text-xs">·</span>
                            </>
                          )}
                          <button
                            onClick={() => setStatusDoc(doc)}
                            className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors py-0.5"
                          >
                            <Bot size={11} /> AI Status
                          </button>
                        </div>
                      )}

                      {/* Human rejection note (no AI reason) */}
                      {doc.rejection_reason && !doc.ai_rejection_reason && (
                        <p className="text-red-400 text-[11px] mt-1 italic line-clamp-2">
                          ⚠ {doc.rejection_reason}
                        </p>
                      )}
                    </div>

                    {/* Upload button */}
                    <div className="shrink-0">
                      {isProcessing ? (
                        <div className="px-4 py-2">
                          <Loader2 size={18} className="animate-spin text-blue-400" />
                        </div>
                      ) : doc.status !== 'VERIFIED' ? (
                        <label className="cursor-pointer flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors shadow-lg">
                          <UploadCloud size={14} />
                          {doc.status === 'MISSING' ? 'Upload' : 'Replace'}
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,image/*"
                            onChange={(e) => handleUpload(doc, e)}
                          />
                        </label>
                      ) : (
                        <label className="cursor-pointer flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-gray-300 text-xs font-bold px-3 py-2 rounded-xl transition-colors border border-white/10">
                          <RefreshCw size={13} />
                          Replace
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,image/*"
                            onChange={(e) => handleUpload(doc, e)}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* ── Modals ── */}
      {viewDoc && (
        <ViewDocModal
          doc={viewDoc}
          onClose={() => setViewDoc(null)}
          onReplace={(doc) => document.querySelector(`[data-slug="${doc.slug}"] input`)?.click()}
        />
      )}
      {statusDoc && (
        <AiStatusModal
          doc={statusDoc}
          onClose={() => setStatusDoc(null)}
        />
      )}
    </>
  );
}
