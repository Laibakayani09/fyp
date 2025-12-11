"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, Send, ChevronDown, ChevronUp, MessageCircle } from "lucide-react";

export default function HelpSection() {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: "How does the AI Success Predictor work?", a: "Our AI analyzes historical visa data and your profile details (GPA, IELTS, Funds) to calculate a probability score based on past trends." },
    { q: "Is my document data secure?", a: "Yes, all documents are processed securely and deleted from our servers after the session ends. We prioritize your privacy." },
    { q: "Can I apply for multiple countries?", a: "Absolutely! You can use the Eligibility Checker for Canada, UK, USA, and Australia separately." },
  ];

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact Form */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white/5 border border-white/10 p-8 rounded-3xl">
          <h3 className="text-xl font-bold text-white mb-2">Get in Touch</h3>
          <p className="text-gray-400 text-sm mb-6">Have a specific question? Send us a message.</p>
          <form className="space-y-4">
            <input type="text" placeholder="Subject" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none" />
            <textarea rows="4" placeholder="Describe your issue..." className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none"></textarea>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-lg flex justify-center items-center gap-2">
              <Send size={18}/> Send Message
            </button>
          </form>
        </motion.div>

        {/* FAQs */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col h-full">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-3xl mb-6 text-white shadow-lg">
            <h3 className="text-lg font-bold flex items-center gap-2"><MessageCircle/> Live Support</h3>
            <p className="text-white/80 text-sm mt-1">Our agents are available 24/7 to assist you.</p>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex-1">
            <h3 className="text-xl font-bold text-white mb-6">FAQs</h3>
            <div className="space-y-3">
              {faqs.map((item, i) => (
                <div key={i} className="border border-white/5 rounded-xl overflow-hidden bg-black/20">
                  <button onClick={() => toggleFaq(i)} className="w-full flex justify-between items-center p-4 text-left text-gray-200 hover:bg-white/5 transition">
                    <span className="font-medium text-sm">{item.q}</span>
                    {openFaq === i ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                  </button>
                  {openFaq === i && <div className="p-4 pt-0 text-gray-400 text-sm border-t border-white/5">{item.a}</div>}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}