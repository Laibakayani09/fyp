"use client";

import { useState, useEffect } from "react";
import { profileService } from "../../app/services/profileService";
import { Save, Loader2, DollarSign } from "lucide-react";

import StatusModal from "@/components/StatusModal";

export default function FinancialForm() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, type: "success", title: "", message: "" });

    const [formData, setFormData] = useState({
        current_monthly_income: "",
        approx_savings: "",
        income_source: "",
        has_sponsor: false,
        sponsor_name: "",
        sponsor_relationship: ""
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await profileService.getFinancialProfile();
            // Sanitize: Convert null/undefined to empty string
            const sanitized = {};
            Object.keys(data).forEach(key => {
                sanitized[key] = (data[key] === null || data[key] === undefined) ? "" : data[key];
            });
            setFormData(prev => ({ ...prev, ...sanitized }));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await profileService.updateFinancialProfile(formData);
            setModalState({ isOpen: true, type: "success", title: "Financial Profile Saved! 💰", message: "Your financial details have been updated." });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Failed to save financial details.";
            setModalState({ isOpen: true, type: "error", title: "Save Failed", message: msg });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

    return (
        <>
            <form onSubmit={handleSubmit} className="space-y-6">

                <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-xl flex items-start gap-3">
                    <DollarSign className="text-blue-600 dark:text-blue-400 mt-1" size={24} />
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Why is this important?</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Visa officers need to ensure you can support yourself during your stay. Be honest and accurate with your financial details.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Monthly Income (USD Equivalent)" name="current_monthly_income" type="number" value={formData.current_monthly_income} onChange={handleChange} placeholder="e.g. 1500" />
                    <InputGroup label="Available Savings (USD Equivalent)" name="approx_savings" type="number" value={formData.approx_savings} onChange={handleChange} placeholder="e.g. 25000" />
                    <InputGroup label="Primary Source of Income" name="income_source" value={formData.income_source} onChange={handleChange} className="md:col-span-2" placeholder="e.g. Salary, Business, Rental Income" />

                    <div className="md:col-span-2 mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4">Sponsor Details (If Applicable)</h3>
                    </div>

                    <label className="md:col-span-2 flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/20 cursor-pointer hover:border-blue-500 transition-all">
                        <input type="checkbox" name="has_sponsor" checked={formData.has_sponsor} onChange={handleChange} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">I have a financial sponsor</span>
                    </label>

                    {formData.has_sponsor && (<>
                        <InputGroup label="Sponsor Name" name="sponsor_name" value={formData.sponsor_name} onChange={handleChange} />
                        <InputGroup label="Relationship to You" name="sponsor_relationship" value={formData.sponsor_relationship} onChange={handleChange} placeholder="e.g. Father, Mother, Uncle" />
                    </>)}
                </div>

                <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-white/10 mt-6">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        Update Financial Profile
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

// Helpers
function InputGroup({ label, className = "", ...props }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <input className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" {...props} />
        </div>
    );
}
