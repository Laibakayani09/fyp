"use client";

import React from "react";

export default function Sidebar({ selected, onSelect }) {
  const modules = [
    { name: "Home", icon: "🏡" },
    { name: "Success Probability", icon: "🎯" },
    { name: "Eligibility Predictor", icon: "📊" },
    { name: "Document Checker", icon: "📝" },
    { name: "Cost Estimator", icon: "💵" },
    { name: "University Compare", icon: "🎓" },
    { name: "Visa Timeline", icon: "⏳" },
    { name: "ChatBot", icon: "🤖" },
  ];

  const currentUser = {
    name: "Noor Fatima",
    role: "Student",
    app: "SmartVisa AI",
    avatar: " image.png",
  };

  return (
    <div className="flex flex-col justify-between bg-gray-800 w-72 h-screen shadow-xl">
      {/* Modules */}
      <div className="p-6 flex-1 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-8 text-white">SmartVisa</h1>
        <ul className="space-y-3">
          {modules.map((module) => (
            <li
              key={module.name}
              onClick={() => onSelect(module.name)}
              className={`flex items-center p-4 rounded-lg cursor-pointer transition-colors text-lg
                ${
                  selected === module.name
                    ? "bg-gray-700 text-white font-semibold"
                    : "hover:bg-gray-700 text-gray-300"
                }`}
            >
              <span className="mr-4 text-2xl">{module.icon}</span>
              <span>{module.name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* User Profile */}
      <div className="p-6 border-t border-gray-700 bg-gray-800 rounded-t-xl">
        <div className="flex items-center space-x-4">
          <img
            src={currentUser.avatar}
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-gray-500"
          />
          <div>
            <p className="font-bold text-white text-xl">{currentUser.name}</p>
            <p className="text-gray-300 text-sm">{currentUser.role}</p>
            <p className="text-gray-400 text-xs mt-1">{currentUser.app}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
