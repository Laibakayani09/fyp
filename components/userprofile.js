import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { profileService } from "@/app/services/profileService";
import {
  User,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  GraduationCap,
  Globe,
  DollarSign,
  Award,
  Edit2,
  Check,
  Clock,
  Briefcase,
  AlertCircle,
  Calendar,
  Loader2
} from "lucide-react";

export default function UserProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await profileService.getProfile();
      setProfile(data);
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-12 shadow-2xl mb-8 flex justify-center items-center min-h-[400px]">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  // Helper to determining highest education level
  const getTopEducation = (history) => {
    if (!history || history.length === 0) return {};

    const priority = {
      'phd': 4,
      'masters': 3,
      'bachelors': 2,
      'high_school': 1
    };

    return history.reduce((prev, current) => {
      const prevRank = priority[prev.level] || 0;
      const currentRank = priority[current.level] || 0;
      return currentRank > prevRank ? current : prev;
    });
  };

  // Derive display data from profile or fallback to defaults
  const user = profile?.user || {};
  const education = getTopEducation(profile?.education_history);
  const testScore = profile?.test_scores?.[0] || {};
  const financial = profile?.financial_profile || {};

  // Helper to format full name
  const fullName = profile?.first_name
    ? `${profile.first_name} ${profile.last_name || ""}`
    : (user.first_name ? `${user.first_name} ${user.last_name || ""}` : "Student");

  // Calculate dynamic readiness from backend or fallback
  const readiness = {
    score: profile?.readiness_score ?? 75,
    nextStep: profile?.readiness_next_step ?? "Update your profile to boost your score."
  };

  const userData = {
    // 1. Personal Info
    name: fullName,
    email: user.email || "N/A",
    phone: user.phone_number || "N/A",
    dob: profile?.date_of_birth || "Not set",
    gender: profile?.gender === 'M' ? 'Male' : (profile?.gender === 'F' ? 'Female' : (profile?.gender || "Not set")),
    homeCountry: profile?.nationality || "Not set",
    city: profile?.city || "Not set",
    avatar: "/default-avatar.png", // Placeholder as avatar upload not yet implemented

    // 2. Academic Info
    educationLevel: education.level ? education.level.replace('_', ' ').toUpperCase() : "Not Added",
    institution: education.institute_name || "Not Added",
    major: education.degree_title || "Not Added",
    score: education.score || "-",
    englishTest: testScore.test_type ? testScore.test_type.toUpperCase() : "None",
    testScore: testScore.overall_score || "-",
    passingYear: education.end_date ? education.end_date.split('-')[0] : "-",

    // 3. Visa & Goals (Placeholder as these fields might not be in backend yet or map to other fields)
    targetCountry: "Canada", // Logic to be added if backend supports it
    targetUniversity: "University of Toronto", // Placeholder
    budget: financial.approx_savings ? `$${financial.approx_savings}` : "Not set",
    intake: "Fall 2024", // Placeholder
    studyGap: "None",
    workExp: `${profile?.years_of_experience || 0} Years`,

    // 4. Checklist Status
    passport: profile?.passport_number ? "Yes" : "Pending",
    bankStatement: financial.approx_savings > 0 ? "Yes" : "Pending",
    policeCert: "Pending" // Placeholder
  };

  return (
    <div className="bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl mb-8 relative overflow-hidden transition-all">

      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-600/5 rounded-full blur-3xl -z-10"></div>

      <div className="flex flex-col lg:flex-row gap-10">

        {/* --- LEFT: SIDEBAR (Avatar & Quick Stats) --- */}
        <div className="flex flex-col items-center lg:w-1/4 space-y-6">

          {/* Avatar Section */}
          <div className="relative group">
            <div className="w-40 h-40 rounded-full p-1 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 shadow-xl">
              <img
                src={userData.avatar}
                alt="Profile"
                className="w-full h-full object-cover rounded-full border-4 border-[#0e0e12] bg-[#0e0e12]"
              />
            </div>
          </div>

          <div className="text-center w-full">
            <h2 className="text-2xl font-bold text-white tracking-wide">{userData.name}</h2>
            <p className="text-blue-400 font-medium text-sm mt-1">Premium Student Account</p>
          </div>

          {/* Profile Strength */}
          <div className="w-full bg-black/20 rounded-2xl p-5 border border-white/5 shadow-inner">
            <div className="flex justify-between text-sm mb-2 font-medium">
              <span className="text-gray-400">Profile Completion</span>
              <span className="text-green-400">{readiness.score}%</span>
            </div>
            <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden mb-3">
              <div
                className="bg-gradient-to-r from-green-400 to-emerald-500 h-full rounded-full shadow-[0_0_10px_#34d399] transition-all duration-1000"
                style={{ width: `${readiness.score}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-gray-500 flex items-start gap-1.5 mt-2">
              <AlertCircle size={14} className="text-yellow-500 flex-shrink-0 mt-0.5" />
              <span className="leading-tight">{readiness.nextStep}</span>
            </p>
          </div>

          {/* Quick Info Tags */}
          <div className="flex flex-wrap gap-2 justify-center">
            <span className="px-3 py-1 bg-blue-500/10 text-blue-300 text-xs rounded-full border border-blue-500/20">Computer Science</span>
            <span className="px-3 py-1 bg-purple-500/10 text-purple-300 text-xs rounded-full border border-purple-500/20">Canada Aspirant</span>
          </div>
        </div>

        {/* --- RIGHT: MEGA FORM (Detailed Sections) --- */}
        <div className="flex-1 space-y-8">

          {/* SECTION 1: PERSONAL DETAILS */}
          <div>
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2 border-b border-white/10 pb-2">
              <User size={20} className="text-blue-400" /> Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <InputField label="Email Address" value={userData.email} icon={<Mail size={16} />} />
              <InputField label="Phone Number" value={userData.phone} icon={<Phone size={16} />} />
              <InputField label="Date of Birth" value={userData.dob} icon={<Calendar size={16} />} />
              <InputField label="Gender" value={userData.gender} icon={<User size={16} />} />
              <InputField label="Home Country" value={userData.homeCountry} icon={<Globe size={16} />} />
              <InputField label="City" value={userData.city} icon={<MapPin size={16} />} />
            </div>
          </div>

          {/* SECTION 2: ACADEMIC PROFILE */}
          <div>
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2 border-b border-white/10 pb-2">
              <GraduationCap size={20} className="text-purple-400" /> Academic Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <InputField label="Latest Degree" value={userData.educationLevel} icon={<BookOpen size={16} />} />
              <InputField label="Institution" value={userData.institution} icon={<Award size={16} />} />
              <InputField label="Major Subject" value={userData.major} icon={<BookOpen size={16} />} />
              <InputField label="CGPA / Grade" value={userData.score} icon={<Check size={16} />} />
              <InputField label="Passing Year" value={userData.passingYear} icon={<Calendar size={16} />} />
              <InputField label="English Test (IELTS/PTE)" value={`${userData.englishTest}: ${userData.testScore}`} icon={<Globe size={16} />} />
            </div>
          </div>

          {/* SECTION 3: VISA & FUTURE PLANS */}
          <div>
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2 border-b border-white/10 pb-2">
              <Globe size={20} className="text-green-400" /> Visa & Study Plans
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <InputField label="Target Country" value={userData.targetCountry} icon={<MapPin size={16} />} />
              <InputField label="Target University" value={userData.targetUniversity} icon={<BookOpen size={16} />} />
              <InputField label="Budget Range" value={userData.budget} icon={<DollarSign size={16} />} />
              <InputField label="Preferred Intake" value={userData.intake} icon={<Clock size={16} />} />
              <InputField label="Study Gap" value={userData.studyGap} icon={<AlertCircle size={16} />} />
              <InputField label="Work Experience" value={userData.workExp} icon={<Briefcase size={16} />} />
            </div>
          </div>

          {/* SECTION 4: DOCUMENTS CHECKLIST (Read Only for Summary) */}
          <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Document Readiness</h4>
            <div className="flex flex-wrap gap-4">
              <StatusTag label="Passport" status={userData.passport} />
              <StatusTag label="Bank Statement" status={userData.bankStatement} />
              <StatusTag label="Police Cert" status={userData.policeCert} />
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end pt-4">
            <button
              onClick={() => router.push("/profile/edit")}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-900/30 flex items-center gap-2 transform hover:scale-105 active:scale-95"
            >
              <Edit2 size={18} /> Edit Full Profile
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

// ----------------------------------------
// ✨ Reusable Input Component (Display Only)
// ----------------------------------------
function InputField({ label, value, icon }) {
  return (
    <div className="group bg-white/5 p-3.5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1.5 uppercase tracking-wide">
        {icon} {label}
      </div>
      <p className="text-white font-medium text-sm truncate pl-1">{value}</p>
    </div>
  );
}

// ----------------------------------------
// ✨ Status Tag Component
// ----------------------------------------
function StatusTag({ label, status }) {
  const color = status === "Yes" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  const icon = status === "Yes" ? <Check size={12} /> : <Clock size={12} />;

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${color}`}>
      {icon} {label}: {status}
    </div>
  );
}