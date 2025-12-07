import React from "react";

const Card = ({ title, value, icon }) => {
  return (
    <div className="bg-white shadow rounded p-5 flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <h3 className="text-gray-500">{title}</h3>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
};

export default Card;
