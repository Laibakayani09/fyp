"use client";

import { useState, useEffect } from "react";
import { profileService } from "../../app/services/profileService";
import { Plus, Trash2, Plane, MapPin } from "lucide-react";

import StatusModal from "@/components/StatusModal";



export default function TravelHistorySection() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, type: "success", title: "", message: "" });

    const [formData, setFormData] = useState({
        country: "",
        visa_type: "Visit",
        from_date: "",
        to_date: "",
        refusal_or_overstay: false,
        notes: ""
    });
    const [saving, setSaving] = useState(false);

    // Local UI states split for user experience, combined on submit/sync
    const [isRefusal, setIsRefusal] = useState(false);
    const [isOverstay, setIsOverstay] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await profileService.getTravelHistory();
            setItems(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure?")) return;
        try {
            await profileService.deleteTravelHistory(id);
            setItems(items.filter(i => i.id !== id));
            setModalState({ isOpen: true, type: "success", title: "Deleted", message: "Travel record removed successfully." });
        } catch (error) {
            setModalState({ isOpen: true, type: "error", title: "Delete Failed", message: "Could not delete record." });
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);

        // Combine booleans for backend
        const payload = {
            ...formData,
            refusal_or_overstay: isRefusal || isOverstay,
            notes: (isRefusal ? "Refused. " : "") + (isOverstay ? "Overstayed. " : "") + formData.notes
        };

        try {
            const newItem = await profileService.addTravelHistory(payload);
            setItems([...items, newItem]);
            setShowForm(false);
            setFormData({
                country: "", visa_type: "Visit",
                from_date: "", to_date: "", refusal_or_overstay: false, notes: ""
            });
            setIsRefusal(false);
            setIsOverstay(false);

            setModalState({ isOpen: true, type: "success", title: "Saved! ✈️", message: "Travel history added successfully." });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Failed to save travel record.";
            setModalState({ isOpen: true, type: "error", title: "Save Failed", message: msg });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Travel History</h3>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <Plus size={18} /> Add Travel
                </button>
            </div>

            {showForm && (
                <div className="bg-gray-50 dark:bg-white/5 border border-blue-200 dark:border-blue-500/30 rounded-xl p-6 animate-in slide-in-from-top-4">
                    <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Add Travel Record</h4>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputGroup label="Country" value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} required />
                        {/* 'Purpose' removed as backend doesn't support it */}
                        <InputGroup label="Visa Type" value={formData.visa_type} onChange={(e) => setFormData({ ...formData, visa_type: e.target.value })} required placeholder="e.g. B1/B2, Student Type C" />
                        <div className="grid grid-cols-2 gap-4">
                            <InputGroup type="date" label="Arrival" value={formData.from_date} onChange={(e) => setFormData({ ...formData, from_date: e.target.value })} required />
                            <InputGroup type="date" label="Departure" value={formData.to_date} onChange={(e) => setFormData({ ...formData, to_date: e.target.value })} required />
                        </div>

                        <div className="md:col-span-2 flex gap-6 pt-2">
                            <CheckboxGroup label="Was this visa refused?" checked={isRefusal} onChange={(e) => setIsRefusal(e.target.checked)} />
                            <CheckboxGroup label="Did you overstay?" checked={isOverstay} onChange={(e) => setIsOverstay(e.target.checked)} />
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-white/10 rounded-lg">Cancel</button>
                            <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50">
                                {saving ? "Saving..." : "Save Record"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-3">
                {items.map((item) => (
                    <div key={item.id} className="relative flex items-center gap-4 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 p-4 rounded-xl shadow-sm">
                        <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-full text-indigo-600 dark:text-indigo-400">
                            <Plane size={20} />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-900 dark:text-white">{item.country} <span className="text-xs font-normal text-gray-500 bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded ml-2">{item.visa_type}</span></h4>
                            <p className="text-sm text-gray-500 capitalize">{item.from_date} to {item.to_date}</p>
                            <div className="flex gap-2 mt-1">
                                {item.refusal_or_overstay && <span className="text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full font-medium">Issue Reported</span>}
                            </div>
                        </div>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Helpers
function InputGroup({ label, className = "", ...props }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <input className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" {...props} />
        </div>
    );
}
function SelectGroup({ label, options, className = "", ...props }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <select className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" {...props}>
                {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
        </div>
    );
}
function CheckboxGroup({ label, ...props }) {
    return (
        <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" {...props} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        </label>
    );
}
