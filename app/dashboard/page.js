"use client";

import { useState } from "react";
import Sidebar from "../../components/sidebar";
import Navbar from "../../components/navbar";
import UserProfile from "../../components/userprofile";
import SuccessForm from "../../components/successform";
import EligibilityForm from "../../components/eligibilityform";
import DocumentCheckerForm from "../../components/documentchecker";
import CostEstimatorForm from "../../components/costestimator";
import UniversityCompareForm from "../../components/universitycompare";
import VisaTimelineForm from "../../components/visatimeline";
import AIResult from "../../components/airesult";
import ChatBot from "../../components/chatbot";

import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const [selectedModule, setSelectedModule] = useState("Home");
  const [prediction, setPrediction] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);

  const currentUser = { name: "Noor Fatima", avatar: "/default-avatar.png" };

  const summaryData = [
    { title: "Predictions Made", value: 128, icon: "📊", module: "Success Probability" },
    { title: "Total Students", value: 54, icon: "🎓", module: "Eligibility Predictor" },
    { title: "Chat Sessions", value: 76, icon: "💬", module: "Document Checker" },
    { title: "Universities Compared", value: 12, icon: "🏫", module: "University Compare" },
  ];

  // ------------------------------
  // Graph Data Examples
  // ------------------------------
  const successGraphData = {
    labels: ["Jan","Feb","Mar","Apr","May"],
    datasets: [{label:"Success Rate", data:[65,70,80,75,90], borderColor:"rgba(99,102,241,1)", backgroundColor:"rgba(99,102,241,0.2)", tension:0.3}]
  };

  const eligibilityGraphData = {
    labels: ["Jan","Feb","Mar","Apr","May"],
    datasets: [{label:"Eligibility Rate", data:[50,60,70,65,80], borderColor:"rgba(16,185,129,1)", backgroundColor:"rgba(16,185,129,0.2)", tension:0.3}]
  };

  const chatGraphData = {
    labels: ["Jan","Feb","Mar","Apr","May"],
    datasets: [{label:"Chat Activity", data:[30,40,35,50,45], borderColor:"rgba(239,68,68,1)", backgroundColor:"rgba(239,68,68,0.2)", tension:0.3}]
  };

  const handleCardClick = (module) => {
    setSelectedModule(module);
    setPrediction(`${module} detailed info loaded!`);
  };

  const handleFormSubmit = async (formData, moduleName) => {
    setPrediction(`${moduleName} prediction/result for input data.`);
  };

  const handleChatSubmit = async (message) => {
    setChatMessages(prev => [...prev, { sender:"user", text:message }]);
    setChatMessages(prev => [...prev, { sender:"bot", text:`Bot reply: ${message}` }]);
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-white relative overflow-hidden">

      <Sidebar selected={selectedModule} onSelect={setSelectedModule} />
      <div className="flex-1 flex flex-col relative z-10">
        <Navbar />

        <main className="p-6 flex-1 overflow-auto">

          {/* ------------------------- */}
          {/* Home Dashboard */}
          {/* ------------------------- */}
          {selectedModule === "Home" && (
            <>
              <UserProfile user={currentUser} stats={summaryData} />

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {summaryData.map(card => (
                  <div
                    key={card.title}
                    onClick={() => handleCardClick(card.module)}
                    className="cursor-pointer flex items-center p-5 bg-white/5 border border-white/10 rounded-3xl shadow-lg backdrop-blur-md hover:scale-105 hover:shadow-blue-500/50 transition-transform duration-300"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-indigo-800/30 text-indigo-400 rounded-full text-2xl mr-4">
                      {card.icon}
                    </div>
                    <div>
                      <p className="text-gray-300">{card.title}</p>
                      <p className="text-xl font-semibold text-white">{card.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Graphs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <GraphCard title="Success Probability Trend" data={successGraphData}/>
                <GraphCard title="Eligibility Predictor Trend" data={eligibilityGraphData}/>
                <GraphCard title="Chat Activity Trend" data={chatGraphData}/>
              </div>

              {/* Diagram / Flow */}
              <div className="bg-white/5 backdrop-blur-2xl border border-white/20 p-6 rounded-3xl shadow-md mb-8">
                <h3 className="text-xl font-semibold text-blue-400 mb-4">Student Journey Flow</h3>
                <ol className="text-gray-300 space-y-2 list-decimal ml-6">
                  <li>Student submits input data</li>
                  <li>AI predicts success probability</li>
                  <li>Documents are checked by AI</li>
                  <li>Cost & timeline are estimated</li>
                  <li>Universities compared & recommendation provided</li>
                </ol>
              </div>
            </>
          )}

          {/* ------------------------- */}
          {/* Module Forms */}
          {/* ------------------------- */}
          {selectedModule !== "Home" && (
            <div className="bg-white/5 backdrop-blur-2xl border border-white/20 p-6 rounded-3xl shadow-md">
              <h3 className="text-xl text-blue-400 font-semibold mb-4">{selectedModule}</h3>

              {selectedModule === "Success Probability" && <ModuleForm form={SuccessForm}/>}
              {selectedModule === "Eligibility Predictor" && <ModuleForm form={EligibilityForm}/>}
              {selectedModule === "Document Checker" && <ModuleForm form={DocumentCheckerForm}/>}
              {selectedModule === "Cost Estimator" && <ModuleForm form={CostEstimatorForm}/>}
              {selectedModule === "University Compare" && <ModuleForm form={UniversityCompareForm}/>}
              {selectedModule === "Visa Timeline" && <ModuleForm form={VisaTimelineForm}/>}

              {prediction && <AIResult result={prediction}/>}

              {/* Module Chart */}
              <div className="mt-6 bg-white/5 backdrop-blur-2xl border border-white/20 p-4 rounded-2xl shadow-md">
                <h4 className="text-blue-400 font-semibold mb-2">Module Chart</h4>
                <Line data={successGraphData}/>
              </div>
            </div>
          )}
        </main>

        {/* ------------------------- */}
        {/* Floating ChatBot Icon */}
        {/* ------------------------- */}
        <div
          className="fixed bottom-6 right-6 z-50 cursor-pointer"
          onClick={()=>setChatOpen(!chatOpen)}
        >
          {!chatOpen ? (
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-2xl shadow-lg hover:scale-110 transition-transform">💬</div>
          ) : (
            <div className="w-80 h-96 bg-white/10 rounded-2xl backdrop-blur-md shadow-lg overflow-hidden">
              <ChatBot messages={chatMessages} onSend={handleChatSubmit}/>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// -----------------------------
// Helper Components
// -----------------------------
function GraphCard({ title, data }) {
  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/20 p-4 rounded-2xl shadow-md hover:shadow-blue-400/40 transition-shadow duration-300">
      <h3 className="font-semibold text-blue-400 mb-2">{title}</h3>
      <Line data={data}/>
    </div>
  );
}

function ModuleForm({ form: FormComponent }) {
  return <FormComponent />;
}
