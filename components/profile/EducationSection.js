"use client";

import { useState, useEffect } from "react";
import { profileService } from "../../app/services/profileService";
import { Plus, Trash2, GraduationCap, Calendar, Loader2 } from "lucide-react";

import StatusModal from "@/components/StatusModal";

export default function EducationSection() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, type: "success", title: "", message: "" });

    // New Item State
    const [formData, setFormData] = useState({
        level: "bachelors",
        degree_title: "",
        institute_name: "",
        score: "",
        start_date: "",
        end_date: ""
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await profileService.getEducation();
            setItems(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this record?")) return;
        try {
            await profileService.deleteEducation(id);
            setItems(items.filter(i => i.id !== id));
            setModalState({ isOpen: true, type: "success", title: "Deleted", message: "Education record removed successfully." });
        } catch (error) {
            setModalState({ isOpen: true, type: "error", title: "Delete Failed", message: "Could not delete record." });
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const newItem = await profileService.addEducation(formData);
            setItems([...items, newItem]);
            setShowForm(false);
            setFormData({ level: "bachelors", degree_title: "", institute_name: "", score: "", start_date: "", end_date: "" }); // Reset

            setModalState({ isOpen: true, type: "success", title: "Saved! 🎓", message: "Education record added successfully." });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Failed to save education record.";
            setModalState({ isOpen: true, type: "error", title: "Save Failed", message: msg });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center p-4"><Loader2 className="animate-spin inline text-blue-500" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Education History</h3>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <Plus size={18} /> Add Education
                </button>
            </div>

            {showForm && (
                <div className="bg-gray-50 dark:bg-white/5 border border-blue-200 dark:border-blue-500/30 rounded-xl p-6 animate-in slide-in-from-top-4">
                    <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Add New Degree</h4>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SelectGroup label="Level" value={formData.level} onChange={(e) => setFormData({ ...formData, level: e.target.value })} options={[
                            { label: "Matric / O-Levels", value: "high_school" },
                            { label: "Intermediate / A-Levels", value: "high_school" },
                            { label: "Bachelors", value: "bachelors" },
                            { label: "Masters", value: "masters" },
                            { label: "PhD", value: "phd" }
                        ]} />
                        <InputGroup label="Degree Title" value={formData.degree_title} onChange={(e) => setFormData({ ...formData, degree_title: e.target.value })} required placeholder="e.g. BS Computer Science" />
                        <InputGroup label="Institute Name" value={formData.institute_name} onChange={(e) => setFormData({ ...formData, institute_name: e.target.value })} required className="md:col-span-2" />
                        <InputGroup label="CGPA / Percentage" value={formData.score} onChange={(e) => setFormData({ ...formData, score: e.target.value })} required placeholder="e.g. 3.5 or 85%" />
                        <InputGroup type="date" label="Start Date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required />
                        <InputGroup type="date" label="End Date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} required />

                        <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-white/10 rounded-lg">Cancel</button>
                            <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50">
                                {saving ? "Saving..." : "Save Record"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-4">
                {items.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8 bg-gray-50 dark:bg-white/5 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">No education records added yet.</p>
                ) : (
                    items.map((item) => (
                        <div key={item.id} className="relative group bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 p-5 rounded-xl shadow-sm hover:shadow-md transition-all">
                            <button onClick={() => handleDelete(item.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={18} />
                            </button>
                            <div className="flex items-start gap-4">
                                <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg text-blue-600 dark:text-blue-400">
                                    <GraduationCap size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 dark:text-white text-lg">{item.degree_title}</h4>
                                    <p className="text-blue-600 dark:text-blue-400 font-medium text-sm">{item.institute_name}</p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        <span className="bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded capitalize">{item.level.replace('_', ' ')}</span>
                                        <span className="flex items-center gap-1"><Calendar size={14} /> {item.start_date} - {item.end_date}</span>
                                        <span>Score: {item.score}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <StatusModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
                title={modalState.title}
                message={modalState.message}
                type={modalState.type}
            />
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
                {options.map(opt => <option key={opt.label} value={opt.value}>{opt.label}</option>)}
            </select>
        </div>
    );
}
