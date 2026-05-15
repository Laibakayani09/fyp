"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, CheckCircle, AlertCircle, MessageSquare, User,
  MapPin, BookOpen, TrendingUp, Languages, Coins, Calendar,
  Sparkles, Building2, StickyNote, ChevronRight, Send, GraduationCap,
  FileText, ExternalLink, Brain, ShieldCheck, Clock,
  BadgeCheck, XCircle, Eye, Phone,
  CreditCard, Plane, Flag, DollarSign,
  Trash2, Plus, ChevronUp,
} from "lucide-react";
import { adminService } from "../../../services/adminService";

// ── Constants & helpers ──────────────────────────────────────────────────────

const AVATAR_COLORS = [
  { bg: "bg-blue-500/20",    text: "text-blue-400"    },
  { bg: "bg-purple-500/20",  text: "text-purple-400"  },
  { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  { bg: "bg-amber-500/20",   text: "text-amber-400"   },
  { bg: "bg-pink-500/20",    text: "text-pink-400"    },
];
function avatarColor(name = "") {
  return AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length];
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
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>{s.label}</span>;
}
function deriveStatus(score = 0) {
  if (score >= 80) return "visa_approved";
  if (score >= 60) return "in_review";
  if (score >= 30) return "in_progress";
  return "incomplete";
}

const PIPELINE_STEPS = [
  { step: 1, label: "Profile complete"      },
  { step: 2, label: "Program shortlisted"   },
  { step: 3, label: "Documents ready"       },
  { step: 4, label: "Application submitted" },
  { step: 5, label: "Offer letter"          },
  { step: 6, label: "Visa applied"          },
  { step: 7, label: "Visa approved"         },
];
function getPipelineStep(score) {
  if (score >= 100) return 7;
  if (score >= 80)  return 6;
  if (score >= 65)  return 5;
  if (score >= 50)  return 4;
  if (score >= 35)  return 3;
  if (score >= 20)  return 2;
  return 1;
}

// ── Doc-status helpers ────────────────────────────────────────────────────────

const DOC_STATUS_CFG = {
  VERIFIED: { label: "Verified",      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", icon: <BadgeCheck size={13} /> },
  PENDING:  { label: "Pending",       cls: "bg-amber-500/15  text-amber-400  border-amber-500/30",    icon: <Clock size={13} />      },
  REJECTED: { label: "Rejected",      cls: "bg-red-500/15    text-red-400    border-red-500/30",      icon: <XCircle size={13} />    },
  MISSING:  { label: "Not Uploaded",  cls: "bg-gray-500/15   text-gray-400   border-gray-500/30",     icon: <AlertCircle size={13}/> },
  EXPIRED:  { label: "Expired",       cls: "bg-orange-500/15 text-orange-400 border-orange-500/30",   icon: <AlertCircle size={13}/> },
};

const AI_STATUS_CFG = {
  PENDING:    { label: "AI Pending",    cls: "bg-gray-500/15   text-gray-400   border-gray-500/30"   },
  PROCESSING: { label: "AI Processing", cls: "bg-blue-500/15   text-blue-400   border-blue-500/30"   },
  PASSED:     { label: "AI Passed",     cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  FAILED:     { label: "AI Failed",     cls: "bg-red-500/15    text-red-400    border-red-500/30"    },
};

const PHASE_CFG = {
  ADMISSION:  { label: "Admission",  cls: "bg-blue-500/15   text-blue-400   border-blue-500/30"    },
  VISA:       { label: "Visa",       cls: "bg-purple-500/15 text-purple-400 border-purple-500/30"  },
  ENROLLMENT: { label: "Enrollment", cls: "bg-teal-500/15   text-teal-400   border-teal-500/30"    },
};

function DocStatusBadge({ status }) {
  const cfg = DOC_STATUS_CFG[status] ?? DOC_STATUS_CFG.MISSING;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      {cfg.icon} {cfg.label}
    </span>
  );
}
function AiStatusBadge({ status }) {
  const cfg = AI_STATUS_CFG[status] ?? AI_STATUS_CFG.PENDING;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, icon, children }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-white/[0.03]">
        <span className="text-gray-400">{icon}</span>
        <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">{title}</h4>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] text-gray-500 uppercase tracking-wide">{label}</span>
      <span className="text-sm text-gray-100 font-medium">{value || "—"}</span>
    </div>
  );
}

function FlagRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-300">{label}</span>
      {value
        ? <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">Yes</span>
        : <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/5 text-gray-500 border border-white/10">No</span>
      }
    </div>
  );
}

// ── Full Profile Tab ──────────────────────────────────────────────────────────

function FullProfileTab({ profile }) {
  const fin = profile.financial_profile;

  return (
    <div className="space-y-5">
      {/* Personal Information */}
      <Section title="Personal Information" icon={<User size={14} />}>
        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          <InfoRow label="First Name"       value={profile.first_name} />
          <InfoRow label="Last Name"        value={profile.last_name} />
          <InfoRow label="Date of Birth"    value={profile.date_of_birth} />
          <InfoRow label="Gender"           value={profile.gender === "M" ? "Male" : profile.gender === "F" ? "Female" : profile.gender} />
          <InfoRow label="Marital Status"   value={profile.marital_status} />
          <InfoRow label="Email"            value={profile.user?.email} />
          <InfoRow label="Phone"            value={profile.user?.phone_number} />
          <InfoRow label="Nationality"      value={profile.nationality} />
          <InfoRow label="Residence Country" value={profile.residence_country} />
          <InfoRow label="City"             value={profile.city} />
          <InfoRow label="Address Line 1"   value={profile.address_line1} />
          <InfoRow label="Address Line 2"   value={profile.address_line2} />
        </div>
      </Section>

      {/* Passport */}
      <Section title="Passport & Study Intent" icon={<CreditCard size={14} />}>
        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          <InfoRow label="Passport Number" value={profile.passport_number} />
          <InfoRow label="Passport Expiry" value={profile.passport_expiry_date} />
          <InfoRow label="Target Country"  value={profile.target_country} />
          <InfoRow label="Degree Type"     value={profile.target_degree_type} />
          <InfoRow label="Profession"      value={profile.profession_title} />
          <InfoRow label="Employer"        value={profile.current_employer} />
          <InfoRow label="Experience"      value={profile.years_of_experience != null ? `${profile.years_of_experience} yr(s)` : null} />
        </div>
      </Section>

      {/* Education */}
      <Section title="Education History" icon={<GraduationCap size={14} />}>
        {profile.education_history?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-white/5">
                  <th className="text-left pb-2 pr-4">Level</th>
                  <th className="text-left pb-2 pr-4">Degree / Field</th>
                  <th className="text-left pb-2 pr-4">Institute</th>
                  <th className="text-left pb-2 pr-4">Period</th>
                  <th className="text-left pb-2 pr-4">Score</th>
                  <th className="text-left pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {profile.education_history.map((edu, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
                    <td className="py-2.5 pr-4 text-gray-300 capitalize">{edu.level?.replace(/_/g, " ")}</td>
                    <td className="py-2.5 pr-4 text-white font-medium">{edu.degree_title}</td>
                    <td className="py-2.5 pr-4 text-gray-300">{edu.institute_name}</td>
                    <td className="py-2.5 pr-4 text-gray-400 text-xs">{edu.start_date} → {edu.end_date || "Present"}</td>
                    <td className="py-2.5 pr-4 text-purple-400 font-medium">{edu.score}</td>
                    <td className="py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${edu.is_completed ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"}`}>
                        {edu.is_completed ? "Completed" : "Ongoing"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No education records added.</p>
        )}
      </Section>

      {/* Language Tests */}
      <Section title="Language Tests" icon={<Languages size={14} />}>
        {profile.test_scores?.length > 0 ? (
          <div className="space-y-3">
            {profile.test_scores.map((t, i) => (
              <div key={i} className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-sm font-semibold text-white uppercase">{t.test_type}</span>
                    <span className="ml-2 text-xs text-gray-500">taken {t.test_date}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-purple-400">{t.overall_score}</span>
                    <span className="text-xs text-gray-500 ml-1">overall</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {["reading", "listening", "writing", "speaking"].map((band) => (
                    <div key={band} className="text-center bg-white/5 rounded-lg p-2">
                      <div className="text-base font-bold text-white">{t[band]}</div>
                      <div className="text-[10px] text-gray-500 capitalize">{band}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">Expiry: {t.expiry_date}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No language tests added.</p>
        )}
      </Section>

      {/* Travel History */}
      <Section title="Travel History" icon={<Plane size={14} />}>
        {profile.travel_history?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-white/5">
                  <th className="text-left pb-2 pr-4">Country</th>
                  <th className="text-left pb-2 pr-4">Visa Type</th>
                  <th className="text-left pb-2 pr-4">From</th>
                  <th className="text-left pb-2 pr-4">To</th>
                  <th className="text-left pb-2 pr-4">Refusal / Overstay</th>
                  <th className="text-left pb-2">Notes</th>
                </tr>
              </thead>
              <tbody>
                {profile.travel_history.map((t, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
                    <td className="py-2.5 pr-4 text-white font-medium">{t.country}</td>
                    <td className="py-2.5 pr-4 text-gray-300">{t.visa_type}</td>
                    <td className="py-2.5 pr-4 text-gray-400 text-xs">{t.from_date}</td>
                    <td className="py-2.5 pr-4 text-gray-400 text-xs">{t.to_date || "—"}</td>
                    <td className="py-2.5 pr-4">
                      {t.refusal_or_overstay
                        ? <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">Yes</span>
                        : <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-500 border border-white/10">No</span>}
                    </td>
                    <td className="py-2.5 text-xs text-gray-400">{t.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No travel history recorded.</p>
        )}
      </Section>

      {/* Financial */}
      <Section title="Financial Profile" icon={<DollarSign size={14} />}>
        {fin ? (
          <div className="grid grid-cols-3 gap-x-6 gap-y-4">
            <InfoRow label="Monthly Income"    value={fin.current_monthly_income != null ? `${fin.income_currency} ${Number(fin.current_monthly_income).toLocaleString()}` : null} />
            <InfoRow label="Income Source"     value={fin.income_source} />
            <InfoRow label="Approx. Savings"   value={fin.approx_savings != null ? `${fin.savings_currency} ${Number(fin.approx_savings).toLocaleString()}` : null} />
            <InfoRow label="Has Sponsor"       value={fin.has_sponsor ? "Yes" : "No"} />
            <InfoRow label="Sponsor Name"      value={fin.sponsor_name} />
            <InfoRow label="Relationship"      value={fin.sponsor_relationship} />
            {fin.notes && <div className="col-span-3"><InfoRow label="Notes" value={fin.notes} /></div>}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No financial profile added.</p>
        )}
      </Section>

      {/* Flags */}
      <Section title="Risk Flags" icon={<Flag size={14} />}>
        <div className="max-w-sm">
          <FlagRow label="Has Travel History"      value={profile.has_travel_history} />
          <FlagRow label="Has Additional Residency" value={profile.has_additional_residency} />
          <FlagRow label="Has Additional Passport"  value={profile.has_additional_passport} />
          <FlagRow label="Visa Refusal History"     value={profile.has_visa_refusal_history} />
        </div>
      </Section>
    </div>
  );
}

// ── Documents Tab ─────────────────────────────────────────────────────────────

function DocumentsTab({ profileId }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingReview, setPendingReview] = useState({});

  // Request-document panel state
  const [showRequest, setShowRequest]       = useState(false);
  const [definitions, setDefinitions]       = useState([]);
  const [defsLoading, setDefsLoading]       = useState(false);
  const [requesting, setRequesting]         = useState(null); // definition id currently being requested

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getStudentDocuments(profileId);
      setDocs(Array.isArray(data) ? data : data.results ?? []);
    } catch {
      setError("Failed to load documents.");
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  async function openRequestPanel() {
    setShowRequest((prev) => {
      if (prev) return false;
      return true;
    });
    if (!showRequest && definitions.length === 0) {
      setDefsLoading(true);
      try {
        const data = await adminService.getDocumentDefinitions(profileId);
        setDefinitions(Array.isArray(data) ? data : []);
      } catch {
        setDefinitions([]);
      } finally {
        setDefsLoading(false);
      }
    }
  }

  async function handleRequest(def) {
    setRequesting(def.id);
    try {
      const newDoc = await adminService.requestDocument(profileId, def.id);
      setDocs((prev) => [...prev, newDoc]);
      setDefinitions((prev) => prev.map((d) => d.id === def.id ? { ...d, already_requested: true } : d));
    } catch (err) {
      alert(err?.response?.data?.detail || "Failed to request document.");
    } finally {
      setRequesting(null);
    }
  }

  function initReview(doc) {
    return { status: doc.status, rejectionReason: doc.rejection_reason || "", saving: false, saved: false, error: null };
  }

  function getReview(doc) {
    return pendingReview[doc.id] ?? initReview(doc);
  }

  function setReview(docId, patch) {
    setPendingReview((prev) => ({
      ...prev,
      [docId]: { ...initReview(docs.find((d) => d.id === docId) ?? {}), ...prev[docId], ...patch },
    }));
  }

  async function saveReview(doc) {
    const r = getReview(doc);
    setReview(doc.id, { saving: true, saved: false, error: null });
    try {
      const updated = await adminService.updateDocumentStatus(doc.id, r.status, r.rejectionReason);
      setDocs((prev) => prev.map((d) => d.id === doc.id ? updated : d));
      setReview(doc.id, { saving: false, saved: true, status: updated.status, rejectionReason: updated.rejection_reason || "" });
      setTimeout(() => setReview(doc.id, { saved: false }), 2500);
    } catch {
      setReview(doc.id, { saving: false, error: "Failed to save. Try again." });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-sm text-red-400 py-6 text-center">{error}</div>;
  }

  // Group definitions by phase for the request panel
  const defsByPhase = definitions.reduce((acc, d) => {
    const p = d.phase || "ADMISSION";
    if (!acc[p]) acc[p] = [];
    acc[p].push(d);
    return acc;
  }, {});
  const phaseOrder = ["ADMISSION", "VISA", "ENROLLMENT"];

  return (
    <div className="space-y-4">
      {/* Header: Request Document button */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {docs.length} document{docs.length !== 1 ? "s" : ""} on record
        </p>
        <button
          onClick={openRequestPanel}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-xl transition"
        >
          {showRequest ? <ChevronUp size={13} /> : <Plus size={13} />}
          Request Document
        </button>
      </div>

      {/* Request Document Panel */}
      {showRequest && (
        <div className="bg-white/[0.03] border border-purple-500/30 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-purple-500/5">
            <FileText size={14} className="text-purple-400" />
            <p className="text-sm font-semibold text-white">Request a Document from Student</p>
          </div>
          {defsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : definitions.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No document definitions found.</p>
          ) : (
            <div className="p-4 space-y-4">
              {phaseOrder.map((phase) => {
                const defs = defsByPhase[phase];
                if (!defs?.length) return null;
                const phaseCfg = PHASE_CFG[phase] ?? PHASE_CFG.ADMISSION;
                return (
                  <div key={phase}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 px-1 ${phaseCfg.cls.split(" ")[1]}`}>
                      {phaseCfg.label}
                    </p>
                    <div className="space-y-1.5">
                      {defs.map((def) => (
                        <div key={def.id} className="flex items-center gap-3 px-3 py-2 bg-white/5 border border-white/10 rounded-xl">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-medium text-gray-100 truncate">{def.name}</p>
                              {def.is_mandatory && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 font-medium">Required</span>
                              )}
                            </div>
                            {def.description && (
                              <p className="text-[10px] text-gray-500 mt-0.5 truncate">{def.description}</p>
                            )}
                          </div>
                          {def.already_requested ? (
                            <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium shrink-0">
                              Requested
                            </span>
                          ) : (
                            <button
                              onClick={() => handleRequest(def)}
                              disabled={requesting === def.id}
                              className="shrink-0 flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-lg transition"
                            >
                              {requesting === def.id ? (
                                <span className="w-2.5 h-2.5 border border-white/40 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Plus size={10} />
                              )}
                              Request
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Document list */}
      {docs.length === 0 && (
        <div className="flex flex-col items-center justify-center h-36 text-center text-sm text-gray-500 border border-white/5 rounded-2xl">
          <FileText size={28} className="mb-2 text-gray-600" />
          No documents on record. Use "Request Document" above to ask the student to upload one.
        </div>
      )}
      {docs.map((doc) => {
        const r = getReview(doc);
        const phase = PHASE_CFG[doc.document_definition?.phase] ?? PHASE_CFG.ADMISSION;
        const aiCfg = AI_STATUS_CFG[doc.ai_status] ?? AI_STATUS_CFG.PENDING;
        const hasFile = !!doc.file;
        const extractedPairs = doc.ai_extracted_data
          ? Object.entries(doc.ai_extracted_data).filter(([, v]) => v !== null && v !== "")
          : [];

        return (
          <div key={doc.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            {/* Document header */}
            <div className="flex items-center justify-between px-5 py-3 bg-white/[0.03] border-b border-white/5">
              <div className="flex items-center gap-3">
                <FileText size={16} className="text-gray-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">{doc.document_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${phase.cls}`}>{phase.label}</span>
                    {doc.document_definition?.is_mandatory && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border bg-red-500/10 text-red-400 border-red-500/30">Required</span>
                    )}
                  </div>
                </div>
              </div>
              <DocStatusBadge status={doc.status} />
            </div>

            <div className="p-5 grid grid-cols-[1fr_auto] gap-6">
              {/* Left: file + AI info */}
              <div className="space-y-4">
                {/* File row */}
                <div>
                  <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Uploaded File</p>
                  {hasFile ? (
                    <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl">
                      <FileText size={16} className="text-purple-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-300 truncate">{doc.file.split("/").pop()}</p>
                        {doc.issue_date && <p className="text-[10px] text-gray-500 mt-0.5">Issued: {doc.issue_date}</p>}
                        {doc.expiry_date && <p className="text-[10px] text-gray-500">Expires: {doc.expiry_date}</p>}
                      </div>
                      <a
                        href={doc.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                      >
                        <Eye size={12} /> View
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 italic">No file uploaded.</p>
                  )}
                </div>

                {/* AI Verification */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Brain size={13} className="text-gray-400" />
                    <p className="text-[11px] text-gray-500 uppercase tracking-wide">AI Verification</p>
                    <AiStatusBadge status={doc.ai_status} />
                    {doc.ai_confidence_score != null && (
                      <span className="text-[10px] text-gray-500 ml-auto">
                        Confidence: <span className="text-white font-medium">{Math.round(doc.ai_confidence_score)}%</span>
                      </span>
                    )}
                  </div>

                  {doc.ai_rejection_reason && (
                    <div className="flex items-start gap-2 p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg mb-2">
                      <XCircle size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-300">{doc.ai_rejection_reason}</p>
                    </div>
                  )}

                  {extractedPairs.length > 0 && (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 p-3 bg-white/[0.03] border border-white/10 rounded-xl">
                      {extractedPairs.map(([key, val]) => (
                        <div key={key} className="flex flex-col gap-0.5">
                          <span className="text-[10px] text-gray-500 capitalize">{key.replace(/_/g, " ")}</span>
                          <span className="text-xs text-gray-200 font-medium truncate">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {extractedPairs.length === 0 && doc.ai_status !== "PENDING" && (
                    <p className="text-xs text-gray-600 italic">No data extracted.</p>
                  )}
                </div>
              </div>

              {/* Right: admin review panel */}
              <div className="w-52 flex-shrink-0 border-l border-white/10 pl-6 flex flex-col gap-3">
                <div>
                  <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Admin Review</p>
                  <select
                    value={r.status}
                    onChange={(e) => setReview(doc.id, { status: e.target.value, saved: false })}
                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none focus:border-purple-500 transition"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>

                {r.status === "REJECTED" && (
                  <div>
                    <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-1.5">Rejection Reason</p>
                    <textarea
                      rows={3}
                      value={r.rejectionReason}
                      onChange={(e) => setReview(doc.id, { rejectionReason: e.target.value })}
                      placeholder="Explain why this document was rejected…"
                      className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 resize-none transition"
                    />
                  </div>
                )}

                {doc.verified_at && r.status !== "REJECTED" && (
                  <p className="text-[10px] text-gray-500">
                    Verified: {new Date(doc.verified_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                )}

                {r.error && <p className="text-[10px] text-red-400">{r.error}</p>}

                <button
                  onClick={() => saveReview(doc)}
                  disabled={r.saving || r.status === doc.status && r.rejectionReason === (doc.rejection_reason || "")}
                  className={`mt-auto flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-xl transition ${
                    r.saved
                      ? "bg-emerald-600 text-white"
                      : "bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-40"
                  }`}
                >
                  {r.saving ? (
                    <span className="w-3 h-3 border border-white/50 border-t-transparent rounded-full animate-spin" />
                  ) : r.saved ? (
                    <><CheckCircle size={12} /> Saved</>
                  ) : (
                    <><ShieldCheck size={12} /> Save Review</>
                  )}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Pipeline Tab ──────────────────────────────────────────────────────────────

function PipelineTab({ profile, displayName, docChecklist }) {
  const readinessScore = profile.readiness_score ?? 0;
  const pipelineStep = getPipelineStep(readinessScore);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm font-semibold text-white">
            {displayName} — {profile.target_country ?? "—"} {profile.target_degree_type ?? ""} pipeline
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Admin is actively guiding this student</p>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
          Step {pipelineStep} of {PIPELINE_STEPS.length}
        </span>
      </div>

      <div className="flex items-center overflow-x-auto pb-4 mb-5">
        {PIPELINE_STEPS.map((s, i) => {
          const done   = s.step < pipelineStep;
          const active = s.step === pipelineStep;
          return (
            <div key={s.step} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center gap-1.5 w-20">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border ${
                  done ? "bg-emerald-500 border-emerald-500 text-white"
                       : active ? "bg-purple-600 border-purple-500 text-white"
                               : "bg-white/5 border-white/10 text-gray-500"
                }`}>
                  {done ? <CheckCircle size={14} /> : s.step}
                </div>
                <span className={`text-center leading-tight text-[10px] ${
                  active ? "text-purple-400 font-medium" : done ? "text-emerald-400" : "text-gray-500"
                }`}>
                  {s.label}
                </span>
              </div>
              {i < PIPELINE_STEPS.length - 1 && (
                <div className={`w-5 h-px mb-4 flex-shrink-0 ${done ? "bg-emerald-500/60" : "bg-white/10"}`} />
              )}
            </div>
          );
        })}
      </div>

      <hr className="border-white/5 mb-5" />

      <div className="grid grid-cols-2 gap-5">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
            Current step — {PIPELINE_STEPS[pipelineStep - 1]?.label}
          </p>
          <div className="space-y-2">
            {docChecklist.filter((d) => !d.ok).slice(0, 3).map((d) => (
              <div key={d.label} className="flex justify-between text-xs p-2.5 bg-white/5 rounded-lg">
                <span className="text-gray-200">{d.label}</span>
                <span className="text-red-400">Missing</span>
              </div>
            ))}
            {docChecklist.filter((d) => !d.ok).length === 0 && (
              <p className="text-xs text-emerald-400 p-2.5 bg-emerald-500/10 rounded-lg">
                All documents collected — ready to advance!
              </p>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Admin actions</p>
          <div className="space-y-2">
            <button className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition">
              <Send size={13} /> Send document reminder
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-300 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition">
              <Building2 size={13} /> Recommend university
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-300 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition">
              <StickyNote size={13} /> Add internal note
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-300 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition">
              <ChevronRight size={13} /> Advance to next step
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Programs Tab ──────────────────────────────────────────────────────────────

const MATCH_COUNTRIES = [
  { label: "🇺🇸 USA",       value: "USA" },
  { label: "🇬🇧 UK",        value: "UK"  },
  { label: "🇨🇦 Canada",    value: "CA"  },
  { label: "🇦🇺 Australia", value: "AU"  },
  { label: "🇩🇪 Germany",   value: "DE"  },
];
const MATCH_DEGREES = [
  { label: "Masters / Post-Grad",    value: "Masters"   },
  { label: "Bachelors / Under-Grad", value: "Bachelors" },
  { label: "PhD",                    value: "Phd"       },
];
const DEGREE_NORMALIZE = { masters: "Masters", bachelors: "Bachelors", phd: "Phd", Phd: "Phd", PhD: "Phd", Masters: "Masters", Bachelors: "Bachelors" };

const ELIGIBILITY_BADGE = {
  likely:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  possible: "bg-amber-500/15   text-amber-400   border-amber-500/30",
  reach:    "bg-orange-500/15  text-orange-400  border-orange-500/30",
  unlikely: "bg-red-500/15     text-red-400     border-red-500/30",
};
const SCORE_COLOR = (v) => v >= 75 ? "text-emerald-400" : v >= 50 ? "text-amber-400" : v >= 30 ? "text-orange-400" : "text-red-400";

function ProgramsTab({ profileId, profile }) {
  const rawCountry = profile.target_country || "USA";
  const rawDegree  = profile.target_degree_type || "";
  const normalizedDegree = DEGREE_NORMALIZE[rawDegree] || DEGREE_NORMALIZE[rawDegree?.toLowerCase()] || "Masters";

  const [country, setCountry] = useState(rawCountry);
  const [degree,  setDegree]  = useState(normalizedDegree);
  const [field,   setField]   = useState("");
  const [maxRes,  setMaxRes]  = useState(20);

  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);

  async function runMatch() {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await adminService.runStudentAssessment(profileId, {
        target_country:     country,
        target_degree_type: degree,
        target_field:       field,
        max_results:        maxRes,
      });
      setResult(data);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.response?.data?.message || err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={14} className="text-purple-400" />
          <p className="text-sm font-semibold text-white">AI Match Configuration</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 uppercase tracking-wide">Country</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 outline-none focus:border-purple-500 transition"
            >
              {MATCH_COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 uppercase tracking-wide">Degree</label>
            <select
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 outline-none focus:border-purple-500 transition"
            >
              {MATCH_DEGREES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 uppercase tracking-wide">Field (optional)</label>
            <input
              type="text"
              value={field}
              onChange={(e) => setField(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-600 outline-none focus:border-purple-500 transition"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 uppercase tracking-wide">Max Results</label>
            <select
              value={maxRes}
              onChange={(e) => setMaxRes(Number(e.target.value))}
              className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 outline-none focus:border-purple-500 transition"
            >
              {[10, 20, 30, 50].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <button
          onClick={runMatch}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition"
        >
          {loading ? (
            <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing profile…</>
          ) : (
            <><Sparkles size={14} /> Run AI Match</>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
          <AlertCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      {/* Results summary */}
      {result && (
        <div className="flex items-center gap-3 text-sm">
          <span className={`text-2xl font-bold tabular-nums ${SCORE_COLOR(result.overall_score)}`}>
            {result.overall_score.toFixed(1)}%
          </span>
          <div>
            <p className="text-white font-semibold">Overall Match Score</p>
            <p className="text-xs text-gray-400">
              {result.total_matches_found} matches · {result.total_programs_evaluated} programs evaluated
            </p>
          </div>
          {result.status === "no_matches" && (
            <span className="ml-auto text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full border border-white/10">
              No programs found for this combination
            </span>
          )}
        </div>
      )}

      {/* Program cards */}
      {result?.matches?.length > 0 && (
        <div className="space-y-3">
          {result.matches.map((m) => {
            const applyHref = m.application_link || m.university_website || null;
            const applyLabel = m.application_link ? "Apply Now" : "Visit Website";
            const tuition  = m.tuition_fee_per_year ? `$${(m.tuition_fee_per_year / 1000).toFixed(0)}k/yr` : null;
            const living   = m.estimated_living_cost ? `$${(m.estimated_living_cost / 1000).toFixed(0)}k living` : null;

            return (
              <div key={m.rank} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-4 transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Row 1: rank + eligibility + STEM + QS */}
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-gray-500 text-xs font-bold">#{m.rank}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${ELIGIBILITY_BADGE[m.eligibility] || "bg-gray-500/15 text-gray-400 border-gray-500/30"}`}>
                        {m.eligibility}
                      </span>
                      {m.is_stem && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-blue-500/15 text-blue-400 border-blue-500/30">STEM</span>
                      )}
                      {m.qs_world_ranking && (
                        <span className="text-[10px] text-gray-500">QS #{m.qs_world_ranking}</span>
                      )}
                    </div>
                    {/* University + program */}
                    <p className="text-sm font-bold text-white leading-snug truncate">{m.university_name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">
                      {m.program_name}
                      {m.department && m.department !== m.program_name && ` · ${m.department}`}
                    </p>
                    {/* Cost row */}
                    {(tuition || living) && (
                      <p className="text-xs text-gray-500 mt-1">
                        {[tuition, living].filter(Boolean).join(" · ")}
                        {m.ielts_required && ` · IELTS ${m.ielts_required}`}
                        {m.application_deadline && ` · Deadline: ${m.application_deadline}`}
                      </p>
                    )}
                    {/* Match reasons */}
                    {m.match_reasons?.[0] && (
                      <p className="text-emerald-400 text-xs mt-1.5">
                        <span className="text-emerald-500 font-bold">+</span> {m.match_reasons[0]}
                      </p>
                    )}
                    {m.gap_reasons?.[0] && (
                      <p className="text-orange-400 text-xs mt-0.5">
                        <span className="text-orange-500 font-bold">–</span> {m.gap_reasons[0]}
                      </p>
                    )}
                  </div>

                  {/* Right: score + action */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <p className={`text-lg font-bold tabular-nums ${SCORE_COLOR(m.probability_score)}`}>
                      {m.probability_score}%
                    </p>
                    {m.total_scholarships > 0 && (
                      <p className="text-[10px] text-amber-400">
                        {m.total_scholarships} scholarship{m.total_scholarships > 1 ? "s" : ""}
                      </p>
                    )}
                    {applyHref && (
                      <a
                        href={applyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition"
                      >
                        {applyLabel} <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Improvement tips */}
      {result?.missing_factors?.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <AlertCircle size={13} className="text-yellow-400" /> Improvement Tips
          </p>
          {result.missing_factors.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 border-l-2 border-l-yellow-400 rounded-xl px-3 py-2.5">
              <span className="text-sm shrink-0">💡</span>
              <p className="text-yellow-200/80 text-xs">{tip}</p>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && (
        <div className="flex flex-col items-center justify-center h-36 text-center text-sm text-gray-500 border border-white/5 rounded-2xl">
          <GraduationCap size={28} className="mb-2 text-gray-600" />
          Configure filters above and click Run AI Match.
        </div>
      )}
    </div>
  );
}

// ── Profile checklist helper (for pipeline) ───────────────────────────────────

function buildDocChecklist(profile) {
  return [
    { label: "Passport copy",      ok: !!profile.passport_number },
    { label: "Education records",  ok: profile.education_history?.length > 0 },
    { label: "Language test score",ok: profile.test_scores?.length > 0 },
    { label: "Financial proof",    ok: !!profile.financial_profile?.approx_savings && parseFloat(profile.financial_profile.approx_savings) > 0 },
    { label: "Travel history",     ok: profile.travel_history?.length > 0 },
  ];
}

// ── Notes Tab ─────────────────────────────────────────────────────────────────

function NotesTab({ profileId }) {
  const [notes,   setNotes]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft,   setDraft]   = useState("");
  const [saving,  setSaving]  = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await adminService.getAdminNotes(profileId);
        setNotes(Array.isArray(data) ? data : []);
      } catch {
        setNotes([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [profileId]);

  async function addNote() {
    if (!draft.trim()) return;
    setSaving(true);
    try {
      const note = await adminService.addAdminNote(profileId, draft.trim());
      setNotes((prev) => [note, ...prev]);
      setDraft("");
    } catch {
      alert("Failed to save note. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(noteId) {
    setDeleting(noteId);
    try {
      await adminService.deleteAdminNote(profileId, noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch {
      alert("Failed to delete note.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Add note form */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <StickyNote size={13} className="text-purple-400" /> Internal Admin Notes
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          placeholder="Add an internal note about this student (deadlines, special circumstances, action items)…"
          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 resize-none transition"
        />
        <div className="flex justify-end">
          <button
            onClick={addNote}
            disabled={saving || !draft.trim()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl transition"
          >
            {saving ? (
              <span className="w-3 h-3 border border-white/40 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Plus size={13} />
            )}
            {saving ? "Saving…" : "Add Note"}
          </button>
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Saved notes */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-gray-600 border border-white/5 rounded-2xl">
          <StickyNote size={26} className="mb-2 text-gray-700" />
          No notes yet. Add one above.
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="bg-white/[0.04] border border-white/10 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <p className="text-xs font-semibold text-purple-400">{note.admin_name}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {new Date(note.created_at).toLocaleString("en-GB", {
                      day: "numeric", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
                <button
                  onClick={() => deleteNote(note.id)}
                  disabled={deleting === note.id}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-40"
                  title="Delete note"
                >
                  {deleting === note.id
                    ? <span className="w-3.5 h-3.5 border border-gray-500 border-t-transparent rounded-full animate-spin block" />
                    : <Trash2 size={13} />}
                </button>
              </div>
              <p className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">{note.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

const TABS = [
  { id: "profile",   label: "Full Profile" },
  { id: "documents", label: "Documents"    },
  { id: "pipeline",  label: "Visa Pipeline"},
  { id: "programs",  label: "Programs"     },
  { id: "notes",     label: "Admin Notes"  },
];

export default function StudentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailTab, setDetailTab] = useState("profile");

  useEffect(() => {
    adminService.getStudentDetail(id)
      .then((data) => { setProfile(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-sm text-gray-500">
        Student not found.{" "}
        <button onClick={() => router.back()} className="text-purple-400 underline">Go back</button>
      </div>
    );
  }

  const displayName = `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim()
    || profile.user?.email?.split("@")[0] || "Unknown";
  const email = profile.user?.email ?? "—";
  const readinessScore = profile.readiness_score ?? 0;
  const status = deriveStatus(readinessScore);
  const color = avatarColor(displayName);
  const initials = getInitials(displayName);
  const latestEdu = profile.education_history?.slice(-1)[0];
  const ielts = profile.test_scores?.find((t) => t.test_type === "ielts");
  const savings = profile.financial_profile?.approx_savings;
  const docChecklist = buildDocChecklist(profile);

  const profileItems = [
    { icon: <MapPin size={14} />,     label: "Target",  val: `${profile.target_country ?? "—"} — ${profile.target_degree_type ?? "—"}` },
    { icon: <BookOpen size={14} />,   label: "Field",   val: latestEdu?.degree_title ?? "—" },
    { icon: <TrendingUp size={14} />, label: "GPA",     val: latestEdu?.score ?? "—" },
    { icon: <Languages size={14} />,  label: "IELTS",   val: ielts ? `${ielts.overall_score} overall` : "—" },
    { icon: <Coins size={14} />,      label: "Savings", val: savings ? `$${Number(savings).toLocaleString()}` : "—" },
    { icon: <Calendar size={14} />,   label: "Joined",  val: profile.created_at ? new Date(profile.created_at).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "—" },
    { icon: <Phone size={14} />,      label: "Phone",   val: profile.user?.phone_number ?? "—" },
  ];

  return (
    <div>
      <button
        onClick={() => router.push("/admin/students")}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-5 transition"
      >
        <ArrowLeft size={16} /> Back to Students
      </button>

      <div className="flex gap-5">
        {/* ── Left profile panel ── */}
        <div className="w-56 flex-shrink-0 bg-[#1e293b] border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-semibold ${color.bg} ${color.text}`}>
              {initials}
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white">{displayName}</p>
              <p className="text-xs text-gray-400 mt-0.5">{email}</p>
            </div>
            <StatusBadge status={status} />
          </div>

          <hr className="border-white/5" />

          <div className="flex flex-col gap-3">
            {profileItems.map(({ icon, label, val }) => (
              <div key={label} className="flex gap-2.5 items-start">
                <span className="text-gray-500 mt-0.5 flex-shrink-0">{icon}</span>
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-xs font-medium text-gray-200">{val}</p>
                </div>
              </div>
            ))}
          </div>

          <hr className="border-white/5" />

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-gray-400">Profile readiness</span>
              <span className="text-purple-400 font-medium">{readinessScore}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full transition-all" style={{ width: `${readinessScore}%` }} />
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-auto">
            <button className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition">
              <MessageSquare size={13} /> Message student
            </button>
            <button
              onClick={() => setDetailTab("profile")}
              className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl border border-white/10 transition"
            >
              <User size={13} /> View Full Profile
            </button>
          </div>
        </div>

        {/* ── Right tabbed panel ── */}
        <div className="flex-1 min-w-0 bg-[#1e293b] border border-white/5 rounded-2xl p-5">
          {/* Tab bar */}
          <div className="flex gap-1 mb-5 border-b border-white/5 pb-3">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDetailTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  detailTab === tab.id
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {detailTab === "profile"   && <FullProfileTab profile={profile} />}
          {detailTab === "documents" && <DocumentsTab profileId={id} />}
          {detailTab === "pipeline"  && <PipelineTab profile={profile} displayName={displayName} docChecklist={docChecklist} />}
          {detailTab === "programs"  && <ProgramsTab profileId={id} profile={profile} />}
          {detailTab === "notes"     && <NotesTab profileId={id} />}
        </div>
      </div>
    </div>
  );
}
