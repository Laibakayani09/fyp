"use client";
import { useState } from "react";

export default function SuccessForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [gpa, setGpa] = useState("");
  const [testScore, setTestScore] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, gpa, testScore });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white shadow-md rounded-md w-full max-w-md">
      <h2 className="text-xl font-bold mb-4">Success Probability</h2>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border p-2 w-full mb-3"
      />
      <input
        type="number"
        placeholder="GPA"
        value={gpa}
        onChange={(e) => setGpa(e.target.value)}
        className="border p-2 w-full mb-3"
      />
      <input
        type="number"
        placeholder="Test Score"
        value={testScore}
        onChange={(e) => setTestScore(e.target.value)}
        className="border p-2 w-full mb-3"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white p-2 rounded-md w-full"
      >
        Predict
      </button>
    </form>
  );
}
