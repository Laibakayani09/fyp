"use client";

import { useState, useEffect } from "react";
import { profileService } from "../../app/services/profileService";
import { Plus, Trash2, Globe, Calendar, Loader2 } from "lucide-react";

import StatusModal from "@/components/StatusModal";



export default function LanguageTestsSection() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, type: "success", title: "", message: "" });

    const [formData, setFormData] = useState({
        test_type: "ielts",
        test_date: "",
        expiry_date: "",
        overall_score: "",
        reading: "",
        listening: "",
        speaking: "",
        writing: ""
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await profileService.getLanguageTests();
            setItems(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this test record?")) return;
        try {
            await profileService.deleteLanguageTest(id);
            setItems(items.filter(i => i.id !== id));
            setModalState({ isOpen: true, type: "success", title: "Deleted", message: "Test record removed successfully." });
        } catch (error) {
            setModalState({ isOpen: true, type: "error", title: "Delete Failed", message: "Could not delete record." });
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const newItem = await profileService.addLanguageTest(formData);
            setItems([...items, newItem]);
            setShowForm(false);
            setFormData({
                test_type: "ielts", test_date: "", expiry_date: "",
                overall_score: "", reading: "", listening: "", speaking: "", writing: ""
            });
            setModalState({ isOpen: true, type: "success", title: "Saved! 🌍", message: "Language test score added successfully." });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Failed to save test score.";
            setModalState({ isOpen: true, type: "error", title: "Save Failed", message: msg });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Language Proficiency</h3>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <Plus size={18} /> Add Test
                </button>
            </div>

            {showForm && (
                <div className="bg-gray-50 dark:bg-white/5 border border-blue-200 dark:border-blue-500/30 rounded-xl p-6 animate-in slide-in-from-top-4">
                    <h4 className="font-semibold mb-4 text-gray-900 dark:text-white">Add Test Score</h4>
                    <form onSubmit={handleSave} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <SelectGroup label="Test Type" value={formData.test_type} onChange={(e) => setFormData({ ...formData, test_type: e.target.value })} className="col-span-2 md:col-span-2" options={[
                            { label: "IELTS", value: "ielts" },
                            { label: "TOEFL", value: "toefl" },
                            { label: "PTE", value: "pte" },
                            { label: "Duolingo", value: "duolingo" },
                            { label: "Other", value: "other" }
                        ]} />
                        <InputGroup type="date" label="Test Date" value={formData.test_date} onChange={(e) => setFormData({ ...formData, test_date: e.target.value })} required className="col-span-1 md:col-span-1" />
                        <InputGroup type="date" label="Expiry Date" value={formData.expiry_date} onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })} required className="col-span-1 md:col-span-1" />

                        <div className="col-span-2 md:col-span-4 border-t border-gray-200 dark:border-white/10 my-2"></div>
                        <p className="col-span-2 md:col-span-4 text-sm font-medium text-gray-500 mb-2">Scores</p>

                        <InputGroup type="number" step="0.5" label="Overall" value={formData.overall_score} onChange={(e) => setFormData({ ...formData, overall_score: e.target.value })} required className="font-bold" />
                        <InputGroup type="number" step="0.5" label="Reading" value={formData.reading} onChange={(e) => setFormData({ ...formData, reading: e.target.value })} />
                        <InputGroup type="number" step="0.5" label="Listening" value={formData.listening} onChange={(e) => setFormData({ ...formData, listening: e.target.value })} />
                        <InputGroup type="number" step="0.5" label="Speaking" value={formData.speaking} onChange={(e) => setFormData({ ...formData, speaking: e.target.value })} />
                        <InputGroup type="number" step="0.5" label="Writing" value={formData.writing} onChange={(e) => setFormData({ ...formData, writing: e.target.value })} />

                        <div className="col-span-2 md:col-span-4 flex justify-end gap-3 mt-4">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-white/10 rounded-lg">Cancel</button>
                            <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50">
                                {saving ? "Saving..." : "Save Score"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {items.map((item) => (
                    <div key={item.id} className="relative group bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 p-5 rounded-xl shadow-sm hover:shadow-md transition-all">
                        <button onClick={() => handleDelete(item.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={18} />
                        </button>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="bg-purple-100 dark:bg-purple-900/30 p-2.5 rounded-lg text-purple-600 dark:text-purple-400">
                                <Globe size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-white text-lg capitalize">{item.test_type}</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Overall Score: <span className="text-blue-600 dark:text-blue-400 font-bold text-base">{item.overall_score}</span></p>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center text-xs text-gray-500">
                            <div className="bg-gray-50 dark:bg-white/5 p-1 rounded">R: {item.reading}</div>
                            <div className="bg-gray-50 dark:bg-white/5 p-1 rounded">L: {item.listening}</div>
                            <div className="bg-gray-50 dark:bg-white/5 p-1 rounded">S: {item.speaking}</div>
                            <div className="bg-gray-50 dark:bg-white/5 p-1 rounded">W: {item.writing}</div>
                        </div>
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
