import React, { useState } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/auth/register", {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password
      });
      
      setToken(data.token);
      setUser(data.user);
      navigate("/profile-setup");
    } catch (err: any) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Visual Side */}
      <div className="hidden md:flex md:w-1/2 bg-blue-600 relative overflow-hidden flex-col justify-between p-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-full h-full bg-blue-500 rounded-full blur-[100px] opacity-50" />
          <div className="absolute bottom-[-20%] left-[-20%] w-full h-full bg-indigo-700 rounded-full blur-[120px] opacity-50" />
        </div>
        
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
              <GraduationCap className="text-white w-7 h-7" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter uppercase italic">AceQuiz <span className="text-blue-200">Portals</span></span>
          </Link>
        </div>

        <div className="relative z-10 space-y-8">
           <div className="space-y-4">
              <h1 className="text-6xl font-black text-white leading-tight uppercase tracking-tighter">Your learning <br/>journey <span className="text-blue-300 italic">begins.</span></h1>
              <p className="text-blue-100 text-lg font-medium italic opacity-80 max-w-md">Join a community of thousands of students exploring knowledge through interactive challenges.</p>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                 <CheckCircle2 className="text-blue-300 w-6 h-6 mb-3" />
                 <p className="text-white font-bold text-sm">Interactive Hub</p>
                 <p className="text-blue-200 text-xs mt-1">Real-time evaluations.</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                 <CheckCircle2 className="text-blue-300 w-6 h-6 mb-3" />
                 <p className="text-white font-bold text-sm">Merit Based</p>
                 <p className="text-blue-200 text-xs mt-1">Global leaderboards.</p>
              </div>
           </div>
        </div>

        <div className="relative z-10 pt-12 border-t border-white/10">
           <p className="text-blue-200 text-xs font-black uppercase tracking-[0.3em]">Institutional Verification Node • 2026</p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 lg:p-24 bg-white">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md space-y-10"
        >
          <div className="text-center md:text-left space-y-2">
             <div className="md:hidden flex justify-center mb-6">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-100">
                  <GraduationCap className="text-white w-7 h-7" />
                </div>
             </div>
             <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter italic">Create <span className="text-blue-600">Account</span></h2>
             <p className="text-slate-400 font-bold text-sm">Join the ecosystem by providing your details below.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold shadow-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <input 
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-slate-800 placeholder:text-slate-300"
                  value={formData.full_name}
                  onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Email</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input 
                  type="email"
                  required
                  placeholder="name@school.edu"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-slate-800 placeholder:text-slate-300"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Pin</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input 
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-slate-800 placeholder:text-slate-300"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Pin</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input 
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-slate-800 placeholder:text-slate-300"
                    value={formData.confirmPassword}
                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <button 
              disabled={loading}
              type="submit"
              className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-3 border-b-4 border-blue-800"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>Initialize Identity <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 text-xs font-black uppercase tracking-widest">
            Identity already mapped? {" "}
            <Link to="/login" className="text-blue-600 hover:underline">Sync here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
