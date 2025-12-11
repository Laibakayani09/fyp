"use client";

import { useState, useRef } from "react";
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
  Camera,
  Clock,
  Briefcase,
  FileText,
  Calendar,
  AlertCircle
} from "lucide-react";

export default function UserProfile({ user }) {
  const [editMode, setEditMode] = useState(false);
  const fileInputRef = useRef(null);
  
  // --- MEGA FORM DATA ---
  const [formData, setFormData] = useState({
    // 1. Personal Info
    name: user?.name || "Noor Fatima",
    email: user?.email || "noor.fatima@example.com",
    phone: user?.phone || "+92 300 1234567",
    dob: "2001-05-15",
    gender: "Female",
    homeCountry: user?.homeCountry || "Pakistan",
    city: "Lahore",
    avatar: user?.avatar || "/default-avatar.png",
    
    // 2. Academic Info
    educationLevel: "Bachelor's",
    institution: "University of Punjab",
    major: "Computer Science",
    cgpa: "3.5",
    englishTest: "IELTS",
    testScore: "7.5",
    passingYear: "2023",

    // 3. Visa & Goals
    targetCountry: "Canada",
    targetUniversity: "University of Toronto",
    budget: "$20,000 - $30,000",
    intake: "Fall 2024",
    studyGap: "None",
    workExp: "1 Year (Internship)",

    // 4. Checklist Status (For Display)
    passport: "Yes",
    bankStatement: "Pending",
    policeCert: "Yes"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 📸 IMAGE UPLOAD LOGIC
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData({ ...formData, avatar: imageUrl });
    }
  };

  const handleSave = () => {
    console.log("Profile Saved:", formData);
    setEditMode(false);
    alert("Profile Updated Successfully! ✅");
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
                src={formData.avatar}
                alt="Profile"
                className="w-full h-full object-cover rounded-full border-4 border-[#0e0e12] bg-[#0e0e12]"
              />
            </div>
            
            {/* Camera Button (Only in Edit Mode) */}
            {editMode && (
              <>
                <button 
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-2 right-2 bg-white text-black p-2.5 rounded-full shadow-lg hover:bg-gray-200 transition-transform transform hover:scale-110"
                  title="Change Photo"
                >
                  <Camera size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </>
            )}
          </div>
          
          <div className="text-center w-full">
            {editMode ? (
               <input 
                 type="text" 
                 name="name" 
                 value={formData.name} 
                 onChange={handleChange}
                 className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-center text-white font-bold text-xl w-full focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
               />
            ) : (
               <h2 className="text-2xl font-bold text-white tracking-wide">{formData.name}</h2>
            )}
            <p className="text-blue-400 font-medium text-sm mt-1">Premium Student Account</p>
          </div>

          {/* Profile Strength */}
          <div className="w-full bg-black/20 rounded-2xl p-5 border border-white/5 shadow-inner">
            <div className="flex justify-between text-sm mb-2 font-medium">
              <span className="text-gray-400">Profile Completion</span>
              <span className="text-green-400">85%</span>
            </div>
            <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden mb-3">
              <div className="bg-gradient-to-r from-green-400 to-emerald-500 w-[85%] h-full rounded-full shadow-[0_0_10px_#34d399]"></div>
            </div>
            <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
              <AlertCircle size={12} className="text-yellow-500"/>
              Add Bank Statement to reach 100%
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
              <InputField label="Email Address" name="email" value={formData.email} onChange={handleChange} editMode={editMode} icon={<Mail size={16}/>} />
              <InputField label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} editMode={editMode} icon={<Phone size={16}/>} />
              <InputField label="Date of Birth" name="dob" value={formData.dob} onChange={handleChange} editMode={editMode} type="date" icon={<Calendar size={16}/>} />
              <InputField label="Gender" name="gender" value={formData.gender} onChange={handleChange} editMode={editMode} icon={<User size={16}/>} />
              <InputField label="Home Country" name="homeCountry" value={formData.homeCountry} onChange={handleChange} editMode={editMode} icon={<Globe size={16}/>} />
              <InputField label="City" name="city" value={formData.city} onChange={handleChange} editMode={editMode} icon={<MapPin size={16}/>} />
            </div>
          </div>

          {/* SECTION 2: ACADEMIC PROFILE */}
          <div>
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2 border-b border-white/10 pb-2">
              <GraduationCap size={20} className="text-purple-400" /> Academic Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <InputField label="Latest Degree" name="educationLevel" value={formData.educationLevel} onChange={handleChange} editMode={editMode} icon={<BookOpen size={16}/>} />
              <InputField label="Institution" name="institution" value={formData.institution} onChange={handleChange} editMode={editMode} icon={<Award size={16}/>} />
              <InputField label="Major Subject" name="major" value={formData.major} onChange={handleChange} editMode={editMode} icon={<BookOpen size={16}/>} />
              <InputField label="CGPA / Grade" name="cgpa" value={formData.cgpa} onChange={handleChange} editMode={editMode} icon={<Check size={16}/>} />
              <InputField label="Passing Year" name="passingYear" value={formData.passingYear} onChange={handleChange} editMode={editMode} icon={<Calendar size={16}/>} />
              <InputField label="English Test (IELTS/PTE)" name="testScore" value={`${formData.englishTest}: ${formData.testScore}`} onChange={handleChange} editMode={editMode} icon={<Globe size={16}/>} />
            </div>
          </div>

          {/* SECTION 3: VISA & FUTURE PLANS */}
          <div>
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2 border-b border-white/10 pb-2">
              <Globe size={20} className="text-green-400" /> Visa & Study Plans
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <InputField label="Target Country" name="targetCountry" value={formData.targetCountry} onChange={handleChange} editMode={editMode} icon={<MapPin size={16}/>} />
              <InputField label="Target University" name="targetUniversity" value={formData.targetUniversity} onChange={handleChange} editMode={editMode} icon={<BookOpen size={16}/>} />
              <InputField label="Budget Range" name="budget" value={formData.budget} onChange={handleChange} editMode={editMode} icon={<DollarSign size={16}/>} />
              <InputField label="Preferred Intake" name="intake" value={formData.intake} onChange={handleChange} editMode={editMode} icon={<Clock size={16}/>} />
              <InputField label="Study Gap" name="studyGap" value={formData.studyGap} onChange={handleChange} editMode={editMode} icon={<AlertCircle size={16}/>} />
              <InputField label="Work Experience" name="workExp" value={formData.workExp} onChange={handleChange} editMode={editMode} icon={<Briefcase size={16}/>} />
            </div>
          </div>

          {/* SECTION 4: DOCUMENTS CHECKLIST (Read Only for Summary) */}
          <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Document Readiness</h4>
            <div className="flex flex-wrap gap-4">
               <StatusTag label="Passport" status={formData.passport} />
               <StatusTag label="Bank Statement" status={formData.bankStatement} />
               <StatusTag label="Police Cert" status={formData.policeCert} />
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end pt-4">
            {!editMode ? (
              <button 
                onClick={() => setEditMode(true)} 
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-900/30 flex items-center gap-2 transform hover:scale-105 active:scale-95"
              >
                <Edit2 size={18}/> Edit Full Profile
              </button>
            ) : (
              <div className="flex gap-4">
                <button 
                  onClick={() => setEditMode(false)} 
                  className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-medium transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave} 
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white rounded-xl font-bold transition shadow-lg shadow-green-900/30 flex items-center gap-2 transform hover:scale-105 active:scale-95"
                >
                  <Check size={18}/> Save Changes
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

// ----------------------------------------
// ✨ Reusable Input Component with Icons
// ----------------------------------------
function InputField({ label, name, value, onChange, editMode, icon, type = "text" }) {
  return (
    <div className="group bg-white/5 p-3.5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1.5 uppercase tracking-wide">
        {icon} {label}
      </div>
      {editMode ? (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full bg-black/20 border border-blue-500/30 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all placeholder-white/20"
        />
      ) : (
        <p className="text-white font-medium text-sm truncate pl-1">{value}</p>
      )}
    </div>
  );
}

// ----------------------------------------
// ✨ Status Tag Component
// ----------------------------------------
function StatusTag({ label, status }) {
  const color = status === "Yes" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  const icon = status === "Yes" ? <Check size={12}/> : <Clock size={12}/>;
  
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${color}`}>
      {icon} {label}: {status}
    </div>
  );
}