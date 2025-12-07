"use client";

import { useState } from "react";

export default function UserProfile({ user }) {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    country: user?.country || "",
    contact: user?.contact || "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    console.log("Saved profile:", formData);
    setEditMode(false);
  };

  return (
    <div className="bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] p-6 rounded-3xl shadow-2xl mb-6 text-white border border-white/10 backdrop-blur-sm">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
        
        {/* User Avatar */}
        <div className="relative group">
          <img
            src={user?.avatar || "/image.png"}
            alt="User Avatar"
            className="w-28 h-28 rounded-full border-4 border-blue-400 shadow-xl object-cover transition-transform duration-300 transform hover:scale-105"
          />
          <div className="absolute bottom-0 right-0 bg-blue-500 p-1 rounded-full border-2 border-white shadow-md cursor-pointer hover:bg-blue-600 transition-colors">
            📷
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1 w-full">
          {!editMode ? (
            <>
              <h2 className="text-3xl font-bold text-blue-400">{user?.name}</h2>
              <p className="text-gray-300">{user?.email}</p>
              <p className="text-gray-400">Country: {user?.country}</p>
              {user?.contact && <p className="text-gray-400">Contact: {user.contact}</p>}
              {user?.createdAt && <p className="text-gray-500 text-sm mt-1">Account Created: {user.createdAt}</p>}
              
              {/* Badges / Labels */}
              <div className="flex flex-wrap mt-3 gap-2">
                <span className="bg-indigo-600/30 text-indigo-200 px-3 py-1 rounded-full text-sm font-medium">Student</span>
                <span className="bg-green-600/30 text-green-200 px-3 py-1 rounded-full text-sm font-medium">Visa Eligible</span>
                <span className="bg-yellow-600/30 text-yellow-200 px-3 py-1 rounded-full text-sm font-medium">Premium User</span>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="Country"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
              <input
                type="text"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="Contact"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>
          )}
        </div>

        {/* Edit Buttons */}
        <div className="flex flex-col space-y-2 md:space-y-0 md:space-x-2 md:flex-row">
          {!editMode ? (
            <button
              onClick={() => setEditMode(true)}
              className="bg-blue-500 hover:bg-blue-600 transition px-5 py-2 rounded-lg shadow-lg font-medium"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                className="bg-green-500 hover:bg-green-600 transition px-5 py-2 rounded-lg shadow-lg font-medium"
              >
                Save
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="bg-red-500 hover:bg-red-600 transition px-5 py-2 rounded-lg shadow-lg font-medium"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
