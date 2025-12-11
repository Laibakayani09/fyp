"use client";

import { useState } from "react";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  LogOut, 
  Bell, 
  Search, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Eye,
  MoreVertical,
  DollarSign
} from "lucide-react";
import { Line, Doughnut } from "react-chartjs-2";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement 
} from 'chart.js';

// Chart.js Register
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // --- DUMMY DATA FOR DEMO ---
  const [users, setUsers] = useState([
    { id: 1, name: "Ali Khan", email: "ali@gmail.com", role: "Student", status: "Active" },
    { id: 2, name: "Sara Ahmed", email: "sara@hotmail.com", role: "Student", status: "Inactive" },
    { id: 3, name: "Noor Fatima", email: "noor@student.com", role: "Premium", status: "Active" },
    { id: 4, name: "John Doe", email: "john@usa.com", role: "Student", status: "Blocked" },
  ]);

  const [applications, setApplications] = useState([
    { id: 101, applicant: "Ali Khan", country: "Canada", type: "Study Visa", status: "Pending", date: "2024-12-10" },
    { id: 102, applicant: "Zara Sheikh", country: "UK", type: "Work Visa", status: "Approved", date: "2024-12-09" },
    { id: 103, applicant: "Bilal Ahmed", country: "Australia", type: "Visit Visa", status: "Rejected", date: "2024-12-08" },
  ]);

  // --- ACTIONS ---
  const handleDeleteUser = (id) => {
    if(confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter(user => user.id !== id));
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setApplications(applications.map(app => app.id === id ? { ...app, status: newStatus } : app));
  };

  // --- CHART DATA ---
  const revenueData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [{
      label: "Revenue ($)",
      data: [500, 1200, 900, 1500, 2000, 1800, 2500],
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139, 92, 246, 0.1)",
      tension: 0.4,
      fill: true
    }]
  };

  const trafficData = {
    labels: ["Direct", "Social", "Referral"],
    datasets: [{
      data: [55, 30, 15],
      backgroundColor: ["#3b82f6", "#10b981", "#f59e0b"],
      borderWidth: 0
    }]
  };

  return (
    <div className="flex min-h-screen bg-[#0f172a] text-gray-100 font-sans selection:bg-purple-500/30">
      
      {/* 1. SIDEBAR */}
      <aside className={`w-64 bg-[#1e293b] border-r border-white/5 flex flex-col transition-all duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-64"} fixed md:relative z-20 h-screen`}>
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/30">A</div>
          <h1 className="text-xl font-bold tracking-wide">Admin<span className="text-purple-400">Panel</span></h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {[
            { name: "Dashboard", icon: <LayoutDashboard size={20}/> },
            { name: "Users", icon: <Users size={20}/> },
            { name: "Applications", icon: <FileText size={20}/> },
            { name: "Settings", icon: <Settings size={20}/> },
          ].map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${activeTab === item.name ? "bg-purple-600 text-white shadow-lg shadow-purple-900/50" : "text-gray-400 hover:bg-white/5 hover:text-gray-100"}
              `}
            >
              {item.icon}
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition">
            <LogOut size={20}/> Sign Out
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-[#1e293b]/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6">
          <h2 className="text-xl font-semibold text-white">{activeTab}</h2>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-2.5 text-gray-500" size={18}/>
              <input type="text" placeholder="Search..." className="bg-[#0f172a] border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500 transition"/>
            </div>
            <button className="relative p-2 bg-white/5 rounded-full hover:bg-white/10 transition">
              <Bell size={20} className="text-gray-300"/>
              <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 border-2 border-[#1e293b]"></div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          
          {/* --- VIEW: DASHBOARD --- */}
          {activeTab === "Dashboard" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { title: "Total Users", value: "1,240", icon: <Users/>, color: "bg-blue-500" },
                  { title: "Applications", value: "345", icon: <FileText/>, color: "bg-yellow-500" },
                  { title: "Approved", value: "210", icon: <CheckCircle/>, color: "bg-green-500" },
                  { title: "Revenue", value: "$12,450", icon: <DollarSign/>, color: "bg-purple-500" },
                ].map((stat, i) => (
                  <div key={i} className="bg-[#1e293b] border border-white/5 p-6 rounded-2xl flex items-center gap-4 hover:translate-y-[-2px] transition-transform shadow-lg">
                    <div className={`p-4 rounded-xl text-white ${stat.color} shadow-lg`}>{stat.icon}</div>
                    <div>
                      <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                      <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#1e293b] border border-white/5 p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-bold mb-4 text-white">Revenue Overview</h3>
                  <div className="h-64 w-full">
                    <Line data={revenueData} options={{ maintainAspectRatio: false }} />
                  </div>
                </div>
                <div className="bg-[#1e293b] border border-white/5 p-6 rounded-2xl shadow-lg flex flex-col items-center">
                  <h3 className="text-lg font-bold mb-4 text-white self-start">Traffic Sources</h3>
                  <div className="h-48 w-48 relative">
                    <Doughnut data={trafficData} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- VIEW: USERS MANAGEMENT --- */}
          {activeTab === "Users" && (
            <div className="bg-[#1e293b] border border-white/5 rounded-2xl overflow-hidden shadow-lg">
              <table className="w-full text-left">
                <thead className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-white/5 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-white">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-300">{user.role}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium 
                          ${user.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                        >
                          <Trash2 size={18}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* --- VIEW: APPLICATIONS (Approval System) --- */}
          {activeTab === "Applications" && (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app.id} className="bg-[#1e293b] border border-white/5 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-lg transition">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
                      <FileText size={24}/>
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{app.applicant}</h4>
                      <p className="text-sm text-gray-400">{app.type} • {app.country}</p>
                      <p className="text-xs text-gray-500 mt-1">Submitted: {app.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold mr-2
                      ${app.status === 'Approved' ? 'bg-green-500/10 text-green-400' : 
                        app.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                      {app.status}
                    </span>
                    
                    {app.status === "Pending" && (
                      <>
                        <button 
                          onClick={() => handleStatusChange(app.id, "Approved")}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-lg transition shadow-lg shadow-green-900/20"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleStatusChange(app.id, "Rejected")}
                          className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 text-gray-300 text-sm font-bold rounded-lg transition"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button className="p-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">
                      <Eye size={18}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* --- VIEW: SETTINGS --- */}
          {activeTab === "Settings" && (
            <div className="max-w-2xl bg-[#1e293b] border border-white/5 p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-white mb-6">General Settings</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Platform Name</label>
                  <input type="text" defaultValue="SmartVisa AI" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-purple-500"/>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Admin Email</label>
                  <input type="email" defaultValue="admin@smartvisa.com" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-purple-500"/>
                </div>
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                  <div>
                    <h4 className="text-white font-medium">Maintenance Mode</h4>
                    <p className="text-xs text-gray-500">Disable platform for users</p>
                  </div>
                  <div className="w-12 h-6 bg-gray-600 rounded-full relative cursor-pointer">
                    <div className="w-4 h-4 bg-white rounded-full absolute top-1 left-1"></div>
                  </div>
                </div>
                <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg transition">
                  Save Changes
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}