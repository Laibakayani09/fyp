"use client";

export default function SettingsPage() {
  return (
    <div className="max-w-lg bg-[#1e293b] border border-white/5 p-8 rounded-3xl">
      <h3 className="text-lg font-bold text-white mb-6">General Settings</h3>
      <div className="space-y-5">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Platform Name</label>
          <input
            type="text"
            defaultValue="SmartVisa AI"
            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-purple-500 transition"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Admin Email</label>
          <input
            type="email"
            defaultValue="admin@smartvisa.com"
            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-purple-500 transition"
          />
        </div>
        <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-sm text-white font-semibold rounded-xl shadow-lg transition">
          Save Changes
        </button>
      </div>
    </div>
  );
}
