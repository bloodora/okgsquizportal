import { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuthStore } from "../lib/store";
import { 
  User, 
  Moon, 
  Sun, 
  Shield, 
  Bell, 
  Database, 
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  Edit2,
  Camera,
  Upload,
  XCircle,
  Save,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import { cn } from "../lib/utils";

export default function Settings() {
  const { user, token, setUser, theme, setTheme } = useAuthStore();
  const [activeTab, setActiveTab] = useState("profile");
  const [showEditModal, setShowEditModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
    student_id: user?.student_id || "",
    dob: user?.dob || "",
    address: user?.address || "",
    gender: user?.gender || "",
    religion: user?.religion || "",
    blood_group: user?.blood_group || "",
    nationality: user?.nationality || "Bangladeshi"
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const updateData = { 
        ...user,
        ...formData
      };
      
      await axios.post("/api/auth/update-profile", updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (user) {
        setUser({ ...user, ...updateData });
      }
      setShowEditModal(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    
    setIsUpdating(true);
    setPasswordError("");
    try {
      await axios.post("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      alert("Password updated successfully!");
    } catch (err: any) {
      setPasswordError(err.response?.data?.error || "Failed to update password.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: "profile", label: "Identity Profile", icon: User },
    { id: "security", label: "Clearance & Security", icon: Shield },
    { id: "system", label: "System Interface", icon: Database },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Account <span className="text-blue-600">Settings</span></h1>
            <p className="text-slate-500 font-medium text-sm">Manage your profile, security, and application experience.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Nav */}
          <div className="lg:col-span-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 lg:w-full min-w-[140px] px-5 py-4 rounded-xl flex items-center lg:justify-start justify-center gap-3 sm:gap-4 transition-all font-bold text-xs sm:text-sm border whitespace-nowrap",
                  activeTab === tab.id 
                    ? "bg-blue-50 border-blue-100 text-blue-600 shadow-sm" 
                    : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                )}
              >
                <tab.icon className="w-4 h-4 sm:w-5 h-5 shrink-0" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 sm:p-8 min-h-[400px] sm:min-h-[500px]">
              {activeTab === "profile" && (
                <div className="space-y-8 sm:space-y-10">
                   <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 border-b border-slate-50 pb-8 sm:pb-10 text-center sm:text-left">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
                        )}
                      </div>
                      <div className="space-y-1 overflow-hidden w-full">
                        <div className="flex items-center justify-between gap-4">
                          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{user?.full_name}</h2>
                          <button 
                            onClick={() => setShowEditModal(true)}
                            className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                        </div>
                        <p className="text-blue-600 font-bold uppercase text-[10px] sm:text-xs tracking-wider truncate">{user?.role} • ID: {user?.id?.slice(0, 8)}</p>
                        <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full w-fit mx-auto sm:mx-0 border border-emerald-100">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                      <InfoItem label="Email Address" value={user?.email} icon={Mail} />
                      <InfoItem label="Phone Number" value={user?.phone || "Not provided"} icon={Phone} />
                      <InfoItem label="Address" value={user?.address || "Not provided"} icon={MapPin} />
                      <InfoItem label="Date of Birth" value={user?.dob || "Not provided"} icon={Calendar} />
                   </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-8">
                   <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Passcode & Encryption</h3>
                        <p className="text-sm text-slate-600 leading-relaxed font-medium">Your account data is secured with institutional-grade protocols. Keep your password safe and update it regularly.</p>
                        <button 
                          onClick={() => setShowPasswordModal(true)}
                          className="mt-6 px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                        >
                          Change Password
                        </button>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Account Protection</label>
                      <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-4">
                          <Bell className="w-5 h-5 text-blue-500" />
                          <span className="text-sm font-bold text-slate-700">Security Notifications</span>
                        </div>
                        <div className="w-12 h-6 bg-blue-600 rounded-full flex items-center justify-end p-1 cursor-pointer">
                          <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                        </div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === "system" && (
                <div className="space-y-8">
                  <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Appearance Theme</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <button 
                          onClick={() => setTheme("light")}
                          className={cn(
                            "p-6 rounded-2xl border-2 flex items-center gap-6 transition-all text-left group",
                            theme === "light" ? "bg-blue-50 border-blue-600 text-blue-700" : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                          )}
                         >
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                              theme === "light" ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                            )}>
                              <Sun className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-sm font-bold block mb-0.5">Light Mode</span>
                              <span className="text-xs font-medium opacity-70 italic">Default OKGS White</span>
                            </div>
                         </button>
                         <button 
                          onClick={() => setTheme("dark")}
                          className={cn(
                            "p-6 rounded-2xl border-2 flex items-center gap-6 transition-all text-left group cursor-not-allowed",
                            theme === "dark" ? "bg-slate-900 border-blue-600 text-white" : "bg-white border-slate-100 text-slate-400 opacity-50"
                          )}
                         >
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                              theme === "dark" ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400"
                            )}>
                              <Moon className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-sm font-bold block mb-0.5">Dark Mode</span>
                              <span className="text-xs font-medium italic opacity-70">(Coming Soon)</span>
                            </div>
                         </button>
                      </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="max-w-2xl w-full p-6 sm:p-10 rounded-[2.5rem] bg-white border border-slate-200 shadow-2xl space-y-8 relative overflow-hidden my-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                   <h2 className="text-2xl font-black italic text-slate-900 uppercase tracking-tighter">Update <span className="text-blue-600">Profile</span></h2>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Institutional records synchronization</p>
                </div>
                <button onClick={() => setShowEditModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin">
                 {/* Avatar */}
                 <div className="flex flex-col items-center gap-4">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-blue-400">
                      {formData.avatar ? (
                        <img src={formData.avatar} className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-3xl">
                      <Upload className="w-5 h-5 text-white" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Profile Identity Node</span>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500"
                        value={formData.full_name}
                        onChange={e => setFormData({...formData, full_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Student / Registration ID</label>
                      <input 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500"
                        value={formData.student_id}
                        onChange={e => setFormData({...formData, student_id: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1.5 text-center col-span-full">
                       <p className="text-[10px] font-medium text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-100 italic">
                         Note: Class, Section, and Roll are institutional fields and can only be modified by administrators for verification integrity.
                       </p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone</label>
                      <input 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500"
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date of Birth</label>
                      <input 
                        type="date"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500"
                        value={formData.dob}
                        onChange={e => setFormData({...formData, dob: e.target.value})}
                      />
                    </div>
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Address</label>
                    <textarea 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-bold outline-none focus:border-blue-500 h-24 resize-none"
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                 </div>

                 <div className="flex flex-col sm:flex-row gap-3">
                   <button 
                    type="button" 
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 py-4 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"
                   >
                     Cancel
                   </button>
                   <button 
                    disabled={isUpdating}
                    type="submit"
                    className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                   >
                     {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                     Commit Changes
                   </button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full p-8 rounded-[2.5rem] bg-white border border-slate-200 shadow-2xl relative"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black italic text-slate-900 uppercase tracking-tighter">Security <span className="text-blue-600">Update</span></h2>
                <button onClick={() => setShowPasswordModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              {passwordError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold text-center rounded-xl mb-6">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                  <input 
                    type="password" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 transition-all"
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                  <input 
                    type="password" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 transition-all"
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                  <input 
                    type="password" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 transition-all"
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 py-4 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500"
                  >
                    Cancel
                  </button>
                  <button 
                    disabled={isUpdating}
                    type="submit"
                    className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                  >
                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Update Password
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}

function InfoItem({ label, value, icon: Icon }: any) {
  return (
    <div className="space-y-1.5 group">
      <p className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider group-hover:text-blue-600 transition-colors">{label}</p>
      <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 group-hover:border-blue-100 transition-all">
        <Icon className="w-4 h-4 text-slate-400" />
        <p className="text-sm font-bold text-slate-800 truncate">{value}</p>
      </div>
    </div>
  );
}
