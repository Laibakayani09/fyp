"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { profileService } from "@/app/services/profileService";
import {
  Sparkles, User, MapPin, Target, Check, ChevronRight, ChevronLeft,
  Loader2, GraduationCap, Languages, BookOpen, AlertCircle, Flag
} from "lucide-react";

const TOTAL_DATA_STEPS = 5;

const STEP_META = [
  { label: "Personal",   icon: User,          color: "blue"   },
  { label: "Background", icon: MapPin,         color: "purple" },
  { label: "Goals",      icon: Target,         color: "green"  },
  { label: "Education",  icon: BookOpen,       color: "amber"  },
  { label: "Language",   icon: Languages,      color: "pink"   },
];

const COLOR_MAP = {
  blue:   { ring: "ring-blue-500",   bg: "bg-blue-500",   text: "text-blue-400",   glow: "shadow-blue-500/30",   border: "border-blue-500",   bgLight: "bg-blue-500/15",   activeBg: "bg-blue-500" },
  purple: { ring: "ring-purple-500", bg: "bg-purple-500", text: "text-purple-400", glow: "shadow-purple-500/30", border: "border-purple-500", bgLight: "bg-purple-500/15", activeBg: "bg-purple-500" },
  green:  { ring: "ring-green-500",  bg: "bg-green-500",  text: "text-green-400",  glow: "shadow-green-500/30",  border: "border-green-500",  bgLight: "bg-green-500/15",  activeBg: "bg-green-500" },
  amber:  { ring: "ring-amber-500",  bg: "bg-amber-500",  text: "text-amber-400",  glow: "shadow-amber-500/30",  border: "border-amber-500",  bgLight: "bg-amber-500/15",  activeBg: "bg-amber-500" },
  pink:   { ring: "ring-pink-500",   bg: "bg-pink-500",   text: "text-pink-400",   glow: "shadow-pink-500/30",   border: "border-pink-500",   bgLight: "bg-pink-500/15",   activeBg: "bg-pink-500" },
};

const TARGET_COUNTRIES = [
  { label: "United States", flag: "🇺🇸", value: "USA" },
  { label: "United Kingdom", flag: "🇬🇧", value: "UK" },
  { label: "Canada",        flag: "🇨🇦", value: "CA"  },
  { label: "Australia",     flag: "🇦🇺", value: "AU"  },
  { label: "Germany",       flag: "🇩🇪", value: "DE"  },
  { label: "New Zealand",   flag: "🇳🇿", value: "NZ"  },
  { label: "Ireland",       flag: "🇮🇪", value: "IE"  },
  { label: "Netherlands",   flag: "🇳🇱", value: "NL"  },
];

const DEGREE_TYPES = [
  { label: "Bachelor's", sub: "Undergraduate", value: "bachelors", icon: "📚" },
  { label: "Master's",   sub: "Post-Graduate", value: "masters",   icon: "🎓" },
  { label: "PhD",        sub: "Doctorate",     value: "phd",       icon: "🔬" },
  { label: "Diploma",    sub: "Certificate",   value: "diploma",   icon: "📜" },
];

// Profile API only accepts lowercase; assessment API needs title-case
const DEGREE_LABEL = { bachelors: "Bachelor's", masters: "Master's", phd: "PhD", diploma: "Diploma" };
const DEGREE_TO_ASSESSMENT = { bachelors: "Bachelors", masters: "Masters", phd: "PhD", diploma: "Bachelors" };

const GENDER_OPTIONS = [
  { label: "Male",   value: "M" },
  { label: "Female", value: "F" },
  { label: "Other",  value: "O" },
];

const EDUCATION_LEVELS = [
  { label: "High School", value: "high_school" },
  { label: "Bachelor's",  value: "bachelors"   },
  { label: "Master's",    value: "masters"     },
  { label: "PhD",         value: "phd"         },
];

const TEST_TYPES = [
  { label: "IELTS",    value: "ielts",    max: 9   },
  { label: "TOEFL",    value: "toefl",    max: 120 },
  { label: "PTE",      value: "pte",      max: 90  },
  { label: "Duolingo", value: "duolingo", max: 160 },
];

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:  (dir) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
};

// ─── Root page ────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep]           = useState(0);
  const [direction, setDirection] = useState(1);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState(null);
  const [done, setDone]           = useState(false);
  const [authorized, setAuthorized] = useState(false);

  const [form, setForm] = useState({
    first_name: "", last_name: "", date_of_birth: "", gender: "M",
    nationality: "", residence_country: "", city: "",
    target_country: "USA", target_degree_type: "masters",
    edu_level: "bachelors", degree_title: "", institute_name: "", grad_year: "", edu_score: "",
    lang_no_test: false, lang_test_type: "ielts",
    lang_overall: "", lang_reading: "", lang_listening: "", lang_writing: "", lang_speaking: "",
  });

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) { router.push("/auth/signin?error=auth_required"); return; }
    setAuthorized(true);
    profileService.getProfile().then((d) => {
      setForm((prev) => ({
        ...prev,
        first_name:       d.first_name       || d.user?.first_name  || prev.first_name,
        last_name:        d.last_name        || d.user?.last_name   || prev.last_name,
        date_of_birth:    d.date_of_birth    || prev.date_of_birth,
        gender:           d.gender           || prev.gender,
        nationality:      d.nationality      || prev.nationality,
        residence_country:d.residence_country|| prev.residence_country,
        city:             d.city             || prev.city,
        target_country:   d.target_country   || prev.target_country,
        // API returns lowercase ("masters"), form now uses lowercase — no conversion needed
        target_degree_type: d.target_degree_type || prev.target_degree_type,
      }));
    }).catch(() => {});
  }, [router]);

  const set  = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setError(null); };
  const pick = (e)    => set(e.target.name, e.target.value);

  const goNext = () => { setDirection(1);  setStep((s) => s + 1); setError(null); };
  const goBack = () => { setDirection(-1); setStep((s) => s - 1); setError(null); };
  const skip   = ()  => { localStorage.setItem("onboarding_complete","true"); router.push("/dashboard"); };

  const handleFinish = async () => {
    setSaving(true); setError(null);

    // 1. Profile (required — bail on failure)
    try {
      await profileService.updateProfile({
        first_name:         form.first_name.trim(),
        last_name:          form.last_name.trim(),
        date_of_birth:      form.date_of_birth || null,
        gender:             form.gender,
        nationality:        form.nationality.trim() || null,
        residence_country:  form.residence_country.trim() || null,
        city:               form.city.trim() || null,
        target_country:     form.target_country,
        target_degree_type: form.target_degree_type, // already lowercase
        address_line1:      form.residence_country.trim() || "Pakistan",
      });
    } catch (err) {
      setSaving(false);
      const data = err?.response?.data;
      if (data && typeof data === "object") {
        const key = Object.keys(data)[0];
        const val = data[key];
        const msg = Array.isArray(val) ? val[0] : String(val);
        setError(`${key.replace(/_/g, " ")}: ${msg}`);
      } else {
        setError("Failed to save your profile. Please check your connection and try again.");
      }
      return;
    }

    // 2. Education (optional — skip silently on failure)
    if (form.degree_title.trim() && form.institute_name.trim()) {
      try {
        const yr = parseInt(form.grad_year) || new Date().getFullYear();
        await profileService.addEducation({
          level:          form.edu_level,
          degree_title:   form.degree_title.trim(),
          institute_name: form.institute_name.trim(),
          start_date:     `${yr - 3}-01-01`,
          end_date:       `${yr}-06-30`,
          is_completed:   true,
          score:          form.edu_score.trim() || "0",
        });
      } catch { /* non-critical */ }
    }

    // 3. Language test (optional — skip silently on failure)
    if (!form.lang_no_test && form.lang_overall.trim()) {
      try {
        const ov    = parseFloat(form.lang_overall);
        const today = new Date().toISOString().split("T")[0];
        const exp   = new Date(); exp.setFullYear(exp.getFullYear() + 2);
        await profileService.addLanguageTest({
          test_type:    form.lang_test_type,
          overall_score: ov,
          reading:      parseFloat(form.lang_reading)   || ov,
          listening:    parseFloat(form.lang_listening) || ov,
          writing:      parseFloat(form.lang_writing)   || ov,
          speaking:     parseFloat(form.lang_speaking)  || ov,
          test_date:    today,
          expiry_date:  exp.toISOString().split("T")[0],
        });
      } catch { /* non-critical */ }
    }

    setSaving(false);
    // assessment service needs title-case degree
    localStorage.setItem("sv_target_country", form.target_country);
    localStorage.setItem("sv_target_degree",  DEGREE_TO_ASSESSMENT[form.target_degree_type] ?? form.target_degree_type);
    localStorage.setItem("onboarding_complete", "true");
    setDirection(1); setDone(true);
  };

  if (!authorized) return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
      <Loader2 className="animate-spin text-blue-400" size={40} />
    </div>
  );

  const canStep1 = form.first_name.trim() && form.last_name.trim();
  const canStep2 = form.nationality.trim() && form.residence_country.trim() && form.city.trim();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4 py-10">

      {/* Skip */}
      {!done && (
        <button onClick={skip} className="fixed top-5 right-5 text-white/35 hover:text-white/70 text-sm transition-colors z-20 hover:underline">
          Skip for now
        </button>
      )}

      {/* Step tracker */}
      {!done && step > 0 && <StepTracker current={step} />}

      {/* Main card */}
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait" custom={direction}>
          {done ? (
            <Slide key="done" dir={1}><DoneStep onContinue={() => router.push("/dashboard")} /></Slide>
          ) : step === 0 ? (
            <Slide key="welcome" dir={direction}><WelcomeStep onNext={goNext} /></Slide>
          ) : step === 1 ? (
            <Slide key="s1" dir={direction}>
              <StepCard step={1} title="Personal Info" subtitle="Tell us a bit about yourself">
                <PersonalFields form={form} set={set} pick={pick} />
                <NavRow onBack={goBack} onNext={goNext} canNext={!!canStep1} />
              </StepCard>
            </Slide>
          ) : step === 2 ? (
            <Slide key="s2" dir={direction}>
              <StepCard step={2} title="Where You're From" subtitle="Your nationality and current location">
                <BackgroundFields form={form} pick={pick} />
                <NavRow onBack={goBack} onNext={goNext} canNext={!!canStep2} />
              </StepCard>
            </Slide>
          ) : step === 3 ? (
            <Slide key="s3" dir={direction}>
              <StepCard step={3} title="Study Destination" subtitle="Where and what do you want to study?">
                <GoalsFields form={form} pick={pick} set={set} />
                <NavRow onBack={goBack} onNext={goNext} canNext={true} nextLabel="Continue" />
              </StepCard>
            </Slide>
          ) : step === 4 ? (
            <Slide key="s4" dir={direction}>
              <StepCard step={4} title="Education Background" subtitle="Your most recent qualification">
                <EducationFields form={form} pick={pick} set={set} />
                <NavRow onBack={goBack} onNext={goNext} canNext={true} nextLabel="Continue" />
              </StepCard>
            </Slide>
          ) : step === 5 ? (
            <Slide key="s5" dir={direction}>
              <StepCard step={5} title="Language Proficiency" subtitle="Your English test scores">
                <LanguageFields form={form} pick={pick} set={set} />
                {error && <ErrorBox msg={error} />}
                <NavRow onBack={goBack} onNext={handleFinish} canNext={true} nextLabel={saving ? "Saving…" : "Finish"} loading={saving} isFinish />
              </StepCard>
            </Slide>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Step tracker ─────────────────────────────────────────────────────────────

function StepTracker({ current }) {
  return (
    <div className="w-full max-w-lg mb-8 px-2">
      <div className="flex items-center">
        {STEP_META.map(({ label, icon: Icon, color }, i) => {
          const idx   = i + 1;
          const done  = idx < current;
          const active = idx === current;
          const c     = COLOR_MAP[color];
          return (
            <div key={idx} className="flex items-center flex-1 last:flex-none">
              {/* Node */}
              <div className="flex flex-col items-center gap-1 flex-none">
                <motion.div
                  animate={active ? { scale: 1.15 } : { scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    done
                      ? `${c.bg} border-transparent shadow-lg ${c.glow}`
                      : active
                      ? `bg-transparent ${c.border} ${c.ring} ring-2 ring-offset-1 ring-offset-transparent`
                      : "bg-white/5 border-white/15"
                  }`}
                >
                  {done
                    ? <Check size={15} className="text-white" strokeWidth={2.5} />
                    : active
                    ? <Icon size={15} className={c.text} />
                    : <span className="text-xs text-white/25 font-semibold">{idx}</span>
                  }
                </motion.div>
                <span className={`text-[10px] font-medium hidden sm:block transition-colors ${
                  active ? c.text : done ? "text-white/40" : "text-white/20"
                }`}>
                  {label}
                </span>
              </div>
              {/* Connector */}
              {i < STEP_META.length - 1 && (
                <div className="flex-1 h-px mx-1.5 mb-3.5 rounded-full overflow-hidden bg-white/10">
                  <motion.div
                    className={`h-full ${COLOR_MAP[STEP_META[i].color].bg}`}
                    initial={false}
                    animate={{ width: current > idx ? "100%" : "0%" }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Animated slide wrapper ───────────────────────────────────────────────────

function Slide({ children, dir }) {
  return (
    <motion.div
      custom={dir}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}

// ─── Step card wrapper ────────────────────────────────────────────────────────

function StepCard({ step, title, subtitle, children }) {
  const meta = STEP_META[step - 1];
  const Icon = meta.icon;
  const c    = COLOR_MAP[meta.color];

  return (
    <div className="bg-white/[0.07] backdrop-blur-2xl border border-white/[0.12] rounded-3xl p-7 shadow-2xl shadow-black/40">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${c.bgLight} border ${c.border} border-opacity-30`}>
          <Icon size={22} className={c.text} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-lg font-bold text-white truncate">{title}</h2>
          </div>
          <p className="text-white/45 text-sm">{subtitle}</p>
        </div>
        <div className="ml-auto shrink-0">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.bgLight} ${c.text} border ${c.border} border-opacity-30`}>
            {step}/{TOTAL_DATA_STEPS}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}

// ─── Welcome screen ───────────────────────────────────────────────────────────

function WelcomeStep({ onNext }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/[0.07] backdrop-blur-2xl border border-white/[0.12] rounded-3xl p-8 shadow-2xl shadow-black/40 text-center"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.1 }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-blue-900/50"
      >
        <Sparkles size={34} className="text-white" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">SmartVisa</span>!
        </h1>
        <p className="text-white/55 text-sm leading-relaxed mb-1">
          Let's set up your profile in 5 quick steps.
        </p>
        <p className="text-white/30 text-xs mb-7">
          Helps our AI give you accurate visa predictions, eligibility checks, and university matches.
        </p>
      </motion.div>

      {/* Step preview cards */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="grid grid-cols-5 gap-2 mb-7"
      >
        {STEP_META.map(({ label, icon: Icon, color }, i) => {
          const c = COLOR_MAP[color];
          return (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.07 }}
              className={`rounded-2xl py-3.5 px-1 flex flex-col items-center gap-2 border ${c.bgLight} ${c.border} border-opacity-20`}
            >
              <Icon size={18} className={c.text} />
              <span className="text-white/55 text-[9px] font-semibold text-center leading-tight">{label}</span>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        whileTap={{ scale: 0.98 }}
        onClick={onNext}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-blue-900/40 transition-all flex items-center justify-center gap-2 text-sm"
      >
        Get Started <ChevronRight size={18} />
      </motion.button>
    </motion.div>
  );
}

// ─── Done screen ──────────────────────────────────────────────────────────────

function DoneStep({ onContinue }) {
  return (
    <div className="bg-white/[0.07] backdrop-blur-2xl border border-white/[0.12] rounded-3xl p-8 shadow-2xl shadow-black/40 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.05 }}
        className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-green-900/50"
      >
        <Check size={46} className="text-white" strokeWidth={3} />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-3xl font-bold text-white mb-2">You're all set! 🎉</h2>
        <p className="text-white/55 text-sm mb-1">Your profile has been saved successfully.</p>
        <p className="text-white/30 text-xs mb-7">Head to your dashboard to explore AI tools tailored to your study goals.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {["AI Eligibility Check", "University Match", "Visa Timeline"].map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              className="bg-green-500/10 border border-green-500/20 rounded-2xl py-3 px-2 text-center"
            >
              <Check size={13} className="text-green-400 mx-auto mb-1" />
              <span className="text-white/45 text-[10px] font-medium">{item}</span>
            </motion.div>
          ))}
        </div>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onContinue}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white font-bold py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
        >
          Go to Dashboard <ChevronRight size={18} />
        </motion.button>
      </motion.div>
    </div>
  );
}

// ─── Field sections ───────────────────────────────────────────────────────────

function PersonalFields({ form, set, pick }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="First Name *" name="first_name" value={form.first_name} onChange={pick} placeholder="e.g. Noor" />
        <Input label="Last Name *"  name="last_name"  value={form.last_name}  onChange={pick} placeholder="e.g. Fatima" />
      </div>

      <Input label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={pick} />

      <div>
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wide block mb-2">Gender</label>
        <ToggleGroup
          options={GENDER_OPTIONS}
          value={form.gender}
          onChange={(v) => set("gender", v)}
          color="blue"
        />
      </div>
    </div>
  );
}

function BackgroundFields({ form, pick }) {
  return (
    <div className="space-y-4">
      <Input label="Nationality *"         name="nationality"       value={form.nationality}       onChange={pick} placeholder="e.g. Pakistani, Indian" />
      <Input label="Country of Residence *" name="residence_country" value={form.residence_country} onChange={pick} placeholder="e.g. Pakistan, UAE, UK" />
      <Input label="City *"                name="city"              value={form.city}              onChange={pick} placeholder="e.g. Lahore, Dubai, London" />
    </div>
  );
}

function GoalsFields({ form, pick, set }) {
  return (
    <div className="space-y-5">
      {/* Country tiles */}
      <div>
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-1.5 mb-2.5">
          <Flag size={11} /> Destination Country
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TARGET_COUNTRIES.map((c) => (
            <motion.label
              key={c.value}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-all text-sm font-medium select-none ${
                form.target_country === c.value
                  ? "border-blue-500 bg-blue-500/20 text-white shadow-lg shadow-blue-900/20"
                  : "border-white/[0.1] bg-white/[0.04] text-white/50 hover:border-white/20 hover:text-white/70 hover:bg-white/[0.07]"
              }`}
            >
              <input type="radio" name="target_country" value={c.value}
                checked={form.target_country === c.value} onChange={pick} className="sr-only" />
              <span className="text-base">{c.flag}</span>
              <span>{c.label}</span>
              {form.target_country === c.value && <Check size={13} className="text-blue-400 ml-auto shrink-0" />}
            </motion.label>
          ))}
        </div>
      </div>

      {/* Degree tiles */}
      <div>
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-1.5 mb-2.5">
          <GraduationCap size={11} /> Degree Level
        </label>
        <div className="grid grid-cols-2 gap-2">
          {DEGREE_TYPES.map((d) => (
            <motion.button
              key={d.value}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => set("target_degree_type", d.value)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                form.target_degree_type === d.value
                  ? "border-green-500 bg-green-500/20 text-white shadow-lg shadow-green-900/20"
                  : "border-white/[0.1] bg-white/[0.04] text-white/50 hover:border-white/20 hover:text-white/70 hover:bg-white/[0.07]"
              }`}
            >
              <span className="text-base">{d.icon}</span>
              <div className="min-w-0">
                <div className="text-sm font-semibold leading-tight truncate">{d.label}</div>
                <div className="text-[10px] text-white/35 leading-tight">{d.sub}</div>
              </div>
              {form.target_degree_type === d.value && <Check size={13} className="text-green-400 ml-auto shrink-0" />}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

function EducationFields({ form, pick, set }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wide block mb-2">Education Level</label>
        <ToggleGroup
          options={EDUCATION_LEVELS}
          value={form.edu_level}
          onChange={(v) => set("edu_level", v)}
          color="amber"
          cols={4}
        />
      </div>
      <Input label="Degree Title"         name="degree_title"   value={form.degree_title}   onChange={pick} placeholder="e.g. BS Computer Science" />
      <Input label="University / Institute" name="institute_name" value={form.institute_name} onChange={pick} placeholder="e.g. FAST NUCES, Lahore" />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Graduation Year" name="grad_year"  value={form.grad_year}  onChange={pick} placeholder="e.g. 2023" type="number" />
        <Input label="GPA / Score"     name="edu_score"  value={form.edu_score}  onChange={pick} placeholder="e.g. 3.5 or 82%" />
      </div>
      <p className="text-white/25 text-xs text-center">Education is optional — you can add more details later from your profile.</p>
    </div>
  );
}

function LanguageFields({ form, pick, set }) {
  const activeTest = TEST_TYPES.find((t) => t.value === form.lang_test_type);

  return (
    <div className="space-y-4">
      {/* Test type */}
      <div>
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wide block mb-2">Select Your Test</label>
        <ToggleGroup
          options={TEST_TYPES}
          value={form.lang_no_test ? null : form.lang_test_type}
          onChange={(v) => { set("lang_test_type", v); set("lang_no_test", false); }}
          color="pink"
          cols={4}
        />
      </div>

      <AnimatePresence mode="wait">
        {!form.lang_no_test && (
          <motion.div
            key="scores"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <Input
              label={`Overall Score (max ${activeTest?.max ?? "—"})`}
              name="lang_overall" type="number" value={form.lang_overall} onChange={pick}
              placeholder={form.lang_test_type === "ielts" ? "e.g. 6.5" : form.lang_test_type === "toefl" ? "e.g. 90" : "e.g. 65"}
            />
            <div>
              <label className="text-xs font-semibold text-white/50 uppercase tracking-wide block mb-2">
                Section Scores <span className="text-white/25 font-normal normal-case">(optional)</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: "Reading",   name: "lang_reading"   },
                  { label: "Listening", name: "lang_listening" },
                  { label: "Writing",   name: "lang_writing"   },
                  { label: "Speaking",  name: "lang_speaking"  },
                ].map(({ label, name }) => (
                  <div key={name}>
                    <label className="text-[11px] text-white/35 font-medium block mb-1">{label}</label>
                    <input
                      type="number" name={name} value={form[name]} onChange={pick}
                      placeholder={form.lang_overall || "—"}
                      className="w-full bg-white/[0.06] border border-white/[0.1] text-white placeholder-white/20 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-400 outline-none transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No test toggle */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={() => set("lang_no_test", !form.lang_no_test)}
        className={`w-full py-2.5 rounded-xl border text-sm font-medium transition-all ${
          form.lang_no_test
            ? "border-pink-500/50 bg-pink-500/10 text-pink-300"
            : "border-white/[0.1] bg-white/[0.04] text-white/40 hover:border-white/20 hover:text-white/60"
        }`}
      >
        {form.lang_no_test ? "✓  " : ""}I don't have a language test yet
      </motion.button>
      {form.lang_no_test && (
        <p className="text-white/25 text-xs text-center -mt-1">You can add it later from your profile. Results may be limited.</p>
      )}
    </div>
  );
}

// ─── Shared primitives ────────────────────────────────────────────────────────

function Input({ label, ...props }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">{label}</label>
      <input
        className="w-full bg-white/[0.06] border border-white/[0.1] text-white placeholder-white/20 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition-all dark:[color-scheme:dark] hover:border-white/20"
        {...props}
      />
    </div>
  );
}

function ToggleGroup({ options, value, onChange, color, cols }) {
  const c = COLOR_MAP[color];
  const gridClass = cols === 4 ? "grid-cols-4" : "grid-cols-3";
  return (
    <div className={`grid ${gridClass} gap-2`}>
      {options.map((o) => {
        const active = value === o.value;
        return (
          <motion.button
            key={o.value}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(o.value)}
            className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
              active
                ? `${c.activeBg} border-transparent text-white shadow-md ${c.glow}`
                : "border-white/[0.1] bg-white/[0.04] text-white/45 hover:border-white/20 hover:text-white/70 hover:bg-white/[0.07]"
            }`}
          >
            {o.label}
          </motion.button>
        );
      })}
    </div>
  );
}

function NavRow({ onBack, onNext, canNext, nextLabel = "Continue", loading = false, isFinish = false }) {
  return (
    <div className="flex gap-3 mt-6">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={onBack}
        className="flex items-center gap-1 px-5 py-3 rounded-xl border border-white/[0.1] text-white/50 hover:text-white hover:border-white/20 hover:bg-white/[0.05] transition-all font-medium text-sm"
      >
        <ChevronLeft size={16} /> Back
      </motion.button>
      <motion.button
        type="button"
        whileTap={canNext && !loading ? { scale: 0.98 } : {}}
        onClick={onNext}
        disabled={!canNext || loading}
        className={`flex-1 flex items-center justify-center gap-2 font-bold py-3 rounded-xl transition-all shadow-lg text-sm ${
          isFinish
            ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-green-900/30"
            : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 shadow-blue-900/30"
        } disabled:opacity-40 disabled:cursor-not-allowed text-white`}
      >
        {loading
          ? <><Loader2 className="animate-spin" size={16} /> Saving…</>
          : <>{nextLabel} {isFinish ? <Check size={16} /> : <ChevronRight size={16} />}</>
        }
      </motion.button>
    </div>
  );
}

function ErrorBox({ msg }) {
  return (
    <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 mt-3">
      <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
      <p className="text-red-300 text-sm">{msg}</p>
    </div>
  );
}
