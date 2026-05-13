"use client";

import { useState, useEffect } from "react";
import { profileService } from "../../app/services/profileService";
import { Save, Loader2, Target } from "lucide-react";

import StatusModal from "@/components/StatusModal";

export default function BioDataForm() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, type: "success", title: "", message: "" });
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        date_of_birth: "",
        gender: "M",
        marital_status: "single",
        nationality: "",
        residence_country: "",
        city: "",
        address_line1: "",
        address_line2: "",
        passport_number: "",
        passport_expiry_date: "",
        profession_title: "",
        current_employer: "",
        years_of_experience: 0,
        has_travel_history: false,
        has_additional_residency: false,
        has_additional_passport: false,
        has_visa_refusal_history: false,
        target_country: "",
        target_degree_type: "",
        intended_field: ""
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await profileService.getProfile();

            // Logic: If profile name is empty, try to derive from User account
            if (!data.first_name && data.user?.first_name) data.first_name = data.user.first_name;
            if (!data.last_name && data.user?.last_name) data.last_name = data.user.last_name;

            // Sanitize data: replace null/undefined with "" for text inputs
            const safeData = Object.keys(data).reduce((acc, key) => {
                acc[key] = data[key] === null || data[key] === undefined ? "" : data[key];
                return acc;
            }, {});

            // Merge with default/API data
            setFormData(prev => ({
                ...prev,
                ...safeData
            }));
        } catch (error) {
            console.error("Failed to load profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Prepare payload: Convert empty strings to null for nullable fields
            const payload = { ...formData };

            // Handle Dates
            if (!payload.date_of_birth) payload.date_of_birth = null;
            if (!payload.passport_expiry_date) payload.passport_expiry_date = null;

            // Handle Unique Nullable Fields
            if (!payload.passport_number) payload.passport_number = null;

            // Handle Choices (Validation strictness)
            if (!payload.gender) payload.gender = "M"; // Default fallback
            if (!payload.marital_status) payload.marital_status = "single";

            // Remove nested objects (read-only in this serializer usually) or let DRF handle it.
            // But it's safer to send clean data.
            delete payload.user;
            delete payload.financial_profile;
            delete payload.education_history;
            delete payload.travel_history;
            delete payload.test_scores;

            await profileService.updateProfile(payload);

            setModalState({
                isOpen: true,
                type: "success",
                title: "Bio Data Saved! ✅",
                message: "Your personal details have been updated successfully."
            });
        } catch (error) {
            console.error("Failed to save", error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Something went wrong while saving your profile.";

            setModalState({
                isOpen: true,
                type: "error",
                title: "Save Failed ❌",
                message: `Could not save changes: ${msg}`
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

    return (
        <>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Personal Details */}
                    <div className="md:col-span-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4">Personal Details</h3>
                    </div>

                    <InputGroup label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} required />
                    <InputGroup label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} required />

                    <InputGroup label="Date of Birth" name="date_of_birth" type="date" value={formData.date_of_birth} onChange={handleChange} />

                    <SelectGroup label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={[
                        { label: "Male", value: "M" },
                        { label: "Female", value: "F" },
                        { label: "Other", value: "O" }
                    ]} />

                    <SelectGroup label="Marital Status" name="marital_status" value={formData.marital_status} onChange={handleChange} options={[
                        { label: "Single", value: "single" },
                        { label: "Married", value: "married" }
                    ]} />

                    {/* Location & Passport */}
                    <div className="md:col-span-2 mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4">Location & Passport</h3>
                    </div>

                    <InputGroup label="Nationality" name="nationality" value={formData.nationality} onChange={handleChange} required placeholder="Country of Citizenship" />
                    <InputGroup label="Country of Residence" name="residence_country" value={formData.residence_country} onChange={handleChange} required />
                    <InputGroup label="City" name="city" value={formData.city} onChange={handleChange} required />

                    <div className="md:col-span-2">
                        <InputGroup label="Address" name="address_line1" value={formData.address_line1} onChange={handleChange} required placeholder="Street Address" />
                    </div>

                    <InputGroup label="Passport Number" name="passport_number" value={formData.passport_number} onChange={handleChange} />
                    <InputGroup label="Passport Expiry" name="passport_expiry_date" type="date" value={formData.passport_expiry_date} onChange={handleChange} />

                    {/* Professional */}
                    <div className="md:col-span-2 mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4">Professional Info</h3>
                    </div>

                    <InputGroup label="Profession Title" name="profession_title" value={formData.profession_title} onChange={handleChange} />
                    <InputGroup label="Current Employer" name="current_employer" value={formData.current_employer} onChange={handleChange} />
                    <InputGroup label="Years of Experience" name="years_of_experience" type="number" value={formData.years_of_experience} onChange={handleChange} />

                    {/* Study Goals */}
                    <div className="md:col-span-2 mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4 flex items-center gap-2">
                            <Target size={18} className="text-blue-400" /> Study Goals
                        </h3>
                    </div>

                    <SelectGroup label="Target Country" name="target_country" value={formData.target_country} onChange={handleChange} options={[
                        { label: "— Not set —", value: "" },
                        { label: "🇺🇸 United States", value: "USA" },
                        { label: "🇬🇧 United Kingdom", value: "UK" },
                        { label: "🇨🇦 Canada", value: "CA" },
                        { label: "🇦🇺 Australia", value: "AU" },
                        { label: "🇩🇪 Germany", value: "DE" },
                        { label: "🇳🇿 New Zealand", value: "NZ" },
                        { label: "🇮🇪 Ireland", value: "IE" },
                        { label: "🇳🇱 Netherlands", value: "NL" },
                    ]} />

                    <SelectGroup label="Target Degree" name="target_degree_type" value={formData.target_degree_type} onChange={handleChange} options={[
                        { label: "— Not set —", value: "" },
                        { label: "Bachelors / Under-Graduate", value: "Bachelors" },
                        { label: "Masters / Post-Graduate", value: "Masters" },
                        { label: "PhD / Doctorate", value: "PhD" },
                        { label: "Diploma / Certificate", value: "Diploma" },
                    ]} />

                    <div className="md:col-span-2">
                        <InputGroup label="Field of Study" name="intended_field" value={formData.intended_field} onChange={handleChange} placeholder="e.g. Computer Science, Business, Engineering" />
                    </div>

                    {/* Flags */}
                    <div className="md:col-span-2 mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <CheckboxGroup label="I have travel history" name="has_travel_history" checked={formData.has_travel_history} onChange={handleChange} />
                        <CheckboxGroup label="I have another residency" name="has_additional_residency" checked={formData.has_additional_residency} onChange={handleChange} />
                        <CheckboxGroup label="I have a second passport" name="has_additional_passport" checked={formData.has_additional_passport} onChange={handleChange} />
                        <CheckboxGroup label="I have visa refusal history" name="has_visa_refusal_history" checked={formData.has_visa_refusal_history} onChange={handleChange} />
                    </div>
                </div>

                <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-white/10 mt-6">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        Save Bio Data
                    </button>
                </div>
            </form>

            <StatusModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
                title={modalState.title}
                message={modalState.message}
                type={modalState.type}
            />
        </>
    );
}

// Helper Components
function InputGroup({ label, ...props }) {
    return (
        <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <input
                className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:[color-scheme:dark] dark:[&::-webkit-calendar-picker-indicator]:filter dark:[&::-webkit-calendar-picker-indicator]:invert"
                {...props}
            />
        </div>
    );
}

function SelectGroup({ label, options, ...props }) {
    return (
        <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <select className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" {...props}>
                {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
        </div>
    );
}

function CheckboxGroup({ label, ...props }) {
    return (
        <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/20 cursor-pointer hover:border-blue-500 transition-all">
            <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" {...props} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        </label>
    );
}
