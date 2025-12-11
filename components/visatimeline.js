"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Circle, Clock, ArrowRight, FileText, Calendar, Send } from "lucide-react";

export default function VisaTimelineForm() {
  // Current active step (0 to 5)
  const [currentStep, setCurrentStep] = useState(2); 

  const steps = [
    { 
      id: 1, 
      title: "Profile & Eligibility", 
      desc: "Check your eligibility and create a profile.", 
      date: "Completed: Dec 01, 2024",
      icon: <FileText size={20}/> 
    },
    { 
      id: 2, 
      title: "Document Preparation", 
      desc: "Gather transcripts, IELTS score, and bank statements.", 
      date: "Completed: Dec 05, 2024",
      icon: <FileText size={20}/> 
    },
    { 
      id: 3, 
      title: "Application Submission", 
      desc: "Submit your visa application to the embassy portal.", 
      date: "Est. Deadline: Dec 15, 2024",
      icon: <Send size={20}/> 
    },
    { 
      id: 4, 
      title: "Biometric Appointment", 
      desc: "Visit the center for fingerprints and photo.", 
      date: "Est. Date: Dec 20, 2024",
      icon: <Calendar size={20}/> 
    },
    { 
      id: 5, 
      title: "Visa Interview / Decision", 
      desc: "Wait for the final decision from the embassy.", 
      date: "Expected: Jan 10, 2025",
      icon: <Clock size={20}/> 
    },
    { 
      id: 6, 
      title: "Travel & Departure", 
      desc: "Book flight tickets and pack your bags!", 
      date: "Spring 2025",
      icon: <ArrowRight size={20}/> 
    },
  ];

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* LEFT: Timeline Visual */}
        <div className="md:col-span-1 bg-white/5 border border-white/10 p-6 rounded-3xl h-full overflow-hidden relative">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Clock className="text-orange-400"/> Your Journey
          </h3>
          
          <div className="relative pl-4 border-l-2 border-white/10 ml-2 space-y-8">
            {steps.map((step, index) => {
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;

              return (
                <div key={step.id} className="relative">
                  {/* Dot Indicator */}
                  <div className={`absolute -left-[25px] top-0 w-6 h-6 rounded-full border-4 flex items-center justify-center bg-[#0A0A0A] transition-all
                    ${isCompleted ? "border-green-500 text-green-500" : isCurrent ? "border-blue-500 text-blue-500 scale-110" : "border-gray-600 text-gray-600"}
                  `}>
                    {isCompleted ? <CheckCircle size={12} fill="currentColor" className="text-black"/> : <Circle size={8} fill="currentColor"/>}
                  </div>

                  <h4 className={`text-sm font-bold ${isCompleted ? "text-gray-400" : isCurrent ? "text-white" : "text-gray-500"}`}>
                    {step.title}
                  </h4>
                  <p className="text-xs text-gray-500">{step.date}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Active Step Details */}
        <motion.div 
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-2 flex flex-col"
        >
          {/* Status Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 rounded-3xl shadow-2xl mb-6 text-center md:text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Clock size={100} />
            </div>
            
            <p className="text-blue-200 uppercase tracking-widest text-xs font-bold mb-2">Current Stage</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
              {steps[currentStep].title}
            </h2>
            <p className="text-white/80 max-w-lg">
              {steps[currentStep].desc}
            </p>
          </div>

          {/* Action Area */}
          <div className="bg-white/5 border border-white/10 p-8 rounded-3xl flex-1">
            <h3 className="text-lg font-semibold text-white mb-4">Required Actions</h3>
            
            <div className="space-y-3 mb-8">
              {/* Fake tasks based on step */}
              <div className="flex items-center gap-3 p-4 bg-black/20 rounded-xl border border-white/5">
                <div className="w-5 h-5 rounded border border-gray-500"></div>
                <span className="text-gray-300 text-sm">Review application form details</span>
              </div>
              <div className="flex items-center gap-3 p-4 bg-black/20 rounded-xl border border-white/5">
                <div className="w-5 h-5 rounded border border-gray-500"></div>
                <span className="text-gray-300 text-sm">Pay visa processing fee ($150)</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={handleNextStep}
                disabled={currentStep === steps.length - 1}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Mark as Completed <ArrowRight size={18}/>
              </button>
            </div>
          </div>

        </motion.div>

      </div>
    </div>
  );
}