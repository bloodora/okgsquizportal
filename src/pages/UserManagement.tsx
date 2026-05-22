import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  ShieldCheck, 
  GraduationCap, 
  UserCircle,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Camera,
  Upload,
  User as UserIcon
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";

interface User {
  id: string;
  name: string;
  full_name: string;
  email: string;
  role: "super_admin" | "admin" | "teacher" | "student";
  class_id?: string;
  section_id?: string;
  phone?: string;
  avatar?: string;
  gender?: string;
  dob?: string;
  blood_group?: string;
  religion?: string;
  nationality?: string;
  parent_name?: string;
  parent_phone?: string;
  address?: string;
  registration_number?: string;
  roll_number?: string;
  student_id?: string;
  class?: string;
  section?: string;
  group_name?: string;
  shift?: string;
  is_active: number;
  last_login?: string;
  created_at: string;
  assigned_classes?: string;
  assigned_subjects?: string;
}

const safeParse = (val: any) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    console.error("Parse error:", e);
    return [];
  }
};

export default function UserManagement() {
  const { token, user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [classes, setClasses] = useState<{id: string, name: string}[]>([]);
  const [allSubjects, setAllSubjects] = useState<{id: string, name: string, class_id?: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "student",
    phone: "",
    student_id: "",
    roll_number: "",
    registration_number: "",
    class: "",
    section: "",
    group_name: "",
    shift: "",
    gender: "",
    dob: "",
    blood_group: "",
    religion: "",
    nationality: "",
    parent_name: "",
    parent_phone: "",
    address: "",
    class_id: "",
    section_id: "",
    avatar: "",
    assigned_classes: [] as string[],
    assigned_subjects: [] as string[]
  });
  const [sections, setSections] = useState<{id: string, name: string}[]>([]);

  useEffect(() => {
    const fetchSections = async () => {
      if (!formData.class_id) {
        setSections([]);
        return;
      }
      try {
        const { data } = await axios.get(`/api/classes/${formData.class_id}/sections`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSections(data);
      } catch (err) {
        console.error("Failed to fetch sections");
      }
    };
    fetchSections();
  }, [formData.class_id, token]);

  const fetchInitialData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [usersRes, classesRes, subjectsRes] = await Promise.all([
        axios.get("/api/users", { headers }),
        axios.get("/api/classes", { headers }),
        axios.get("/api/subjects", { headers })
      ]);
      setUsers(usersRes.data);
      setClasses(classesRes.data);
      setAllSubjects(subjectsRes.data);
    } catch (err) {
      console.error("Failed to fetch initial data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await axios.patch(`/api/users/${editingUser.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post("/api/users", formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setShowModal(false);
      setEditingUser(null);
      resetForm();
      fetchInitialData();
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || "Action failed due to unknown error.";
      alert(`Action failed: ${message}`);
    }
  };

  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false,
    id: "",
    name: ""
  });

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/users/${deleteModal.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeleteModal({ isOpen: false, id: "", name: "" });
      fetchInitialData();
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || "Deletion failed.";
      alert(`Deletion failed: ${message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      password: "",
      role: "student",
      phone: "",
      student_id: "",
      roll_number: "",
      registration_number: "",
      class: "",
      section: "",
      group_name: "",
      shift: "",
      gender: "",
      dob: "",
      blood_group: "",
      religion: "",
      nationality: "Bangladeshi",
      parent_name: "",
      parent_phone: "",
      address: "",
      class_id: "",
      section_id: "",
      avatar: "",
      assigned_classes: [],
      assigned_subjects: []
    });
  };

  const filteredUsers = users.filter(u => {
    const searchLower = search.toLowerCase();
    const matchesSearch = (u.email || "").toLowerCase().includes(searchLower) || 
                         (u.full_name || "").toLowerCase().includes(searchLower) ||
                         (u.student_id || "").toLowerCase().includes(searchLower);
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <ShieldCheck className="w-4 h-4 text-cyan-400" />;
      case 'admin': return <UserCircle className="w-4 h-4 text-indigo-400" />;
      case 'teacher': return <GraduationCap className="w-4 h-4 text-emerald-400" />;
      default: return <Users className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Image too large. Max 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              User <span className="text-blue-600">Management</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Manage accounts and access levels for everyone.
            </p>
          </div>
          <button 
            onClick={() => { resetForm(); setEditingUser(null); setShowModal(true); }}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95"
          >
            <UserPlus className="w-5 h-5" />
            Add New User
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name, email or student ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900"
            />
          </div>
          <div className="md:col-span-4">
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500/50 transition-all cursor-pointer text-slate-600"
            >
              <option value="all">All Roles</option>
              <option value="super_admin">Super Admins</option>
              <option value="admin">Admins</option>
              <option value="teacher">Teachers</option>
              <option value="student">Students</option>
            </select>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Information</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Last Login</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-20 text-center">
                      <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
                      <p className="text-sm font-medium text-slate-500">Loading directory...</p>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-20 text-center">
                      <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                      <p className="text-sm font-medium text-slate-500">No users found matching your criteria.</p>
                    </td>
                  </tr>
                ) : filteredUsers.map((u) => (
                  <tr key={u.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                          {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover rounded-xl" /> : (u.full_name?.[0] || "?")}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm leading-none mb-1">{u.full_name}</h4>
                          <p className="text-xs text-slate-500 font-medium">{u.email}</p>
                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <span className="text-[10px] font-mono text-slate-400">ID: {u.id?.slice(0, 8)}</span>
                            {u.role === 'student' && (u.class || u.class_id) && (
                              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-bold border border-blue-100 uppercase">
                                {u.class || "Class ID: " + u.id?.slice(0, 4)} {u.section ? `- ${u.section}` : ""}
                              </span>
                            )}
                            {u.is_active ? 
                              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"><CheckCircle2 className="w-2.5 h-2.5" /> ACTIVE</span> :
                              <span className="flex items-center gap-1 text-[10px] font-bold text-red-500"><XCircle className="w-2.5 h-2.5" /> INACTIVE</span>
                            }
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider",
                        u.role === 'super_admin' ? "bg-blue-600 text-white border-blue-600" :
                        u.role === 'admin' ? "bg-indigo-50 text-indigo-600 border-indigo-100" :
                        u.role === 'teacher' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                        "bg-slate-50 text-slate-500 border-slate-200"
                      )}>
                        {u.role.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-medium text-slate-600">
                        {u.last_login ? new Date(u.last_login).toLocaleDateString() + ' ' + new Date(u.last_login).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Never"}
                      </p>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => setViewUser(u)}
                          className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-all"
                          title="View Details"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setEditingUser(u);
                            setFormData({
                              full_name: u.full_name || "",
                              email: u.email,
                              password: "",
                              role: u.role,
                              phone: u.phone || "",
                              student_id: u.student_id || "",
                              roll_number: u.roll_number || "",
                              registration_number: u.registration_number || "",
                              class: u.class || "",
                              section: u.section || "",
                              class_id: u.class_id || "",
                              section_id: u.section_id || "",
                              avatar: u.avatar || "",
                              group_name: u.group_name || "",
                              shift: u.shift || "",
                              gender: u.gender || "",
                              dob: u.dob || "",
                              blood_group: u.blood_group || "",
                              religion: u.religion || "",
                              nationality: u.nationality || "Bangladeshi",
                              parent_name: u.parent_name || "",
                              parent_phone: u.parent_phone || "",
                              address: u.address || "",
                              assigned_classes: safeParse(u.assigned_classes),
                              assigned_subjects: safeParse(u.assigned_subjects)
                            });
                            setShowModal(true);
                          }}
                          className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, id: u.id, name: u.full_name })}
                          className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DeleteConfirmationModal 
        isOpen={deleteModal.isOpen}
        itemName={deleteModal.name}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDelete}
        title="Terminate Identity"
      />

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="max-w-2xl w-full p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] bg-white dark:bg-[#0a0c14] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6 sm:space-y-8 relative overflow-hidden my-auto"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full -mr-32 -mt-32" />
              
              <div>
                <h2 className="text-xl sm:text-2xl font-black italic text-slate-900 dark:text-white uppercase tracking-tighter">
                  {editingUser ? "Configure Identity" : "Identity Provisioning"}
                </h2>
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] mt-1">
                  Ensure all metadata aligns with institutional standards.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 relative z-10 max-h-[70vh] overflow-y-auto pr-2 scrollbar-thin">
                {/* Avatar Upload */}
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="relative group">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-slate-100 dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden">
                      {formData.avatar ? (
                        <img src={formData.avatar} className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-3xl">
                      <Upload className="w-6 h-6 text-white" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Profile Synchronization</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Full Identity (Given Name)</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. John Miller"
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs font-bold outline-none focus:border-cyan-500/50 transition-all text-slate-900 dark:text-white"
                    value={formData.full_name}
                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Communication Node (Email)</label>
                    <input 
                      type="email"
                      required
                      placeholder="john@acekg.com"
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs font-bold outline-none focus:border-cyan-500/50 transition-all text-slate-900 dark:text-white"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Secure Access Key (Password)</label>
                    <input 
                      type="password"
                      placeholder={editingUser ? "Leave blank to preserve current" : "••••••••"}
                      required={!editingUser}
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs font-bold outline-none focus:border-cyan-500/50 transition-all text-slate-900 dark:text-white"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Clearance Level (Role)</label>
                    <select 
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs font-bold outline-none cursor-pointer text-slate-900 dark:text-white"
                      value={formData.role}
                      onChange={e => setFormData({...formData, role: e.target.value as any})}
                    >
                      {currentUser?.role === 'super_admin' && <option value="super_admin">Super Admin</option>}
                      {(currentUser?.role === 'super_admin' || currentUser?.role === 'admin') && <option value="admin">Admin</option> }
                      {(currentUser?.role === 'super_admin' || currentUser?.role === 'admin') && <option value="teacher">Teacher</option>}
                      <option value="student">Student</option>
                    </select>
                  </div>

                  {formData.role === "teacher" && (
                    <>
                      <div className="sm:col-span-2 space-y-4">
                        <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Class Assignment</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                          {classes.map(c => (
                            <label key={c.id} className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                checked={formData.assigned_classes.includes(c.id)}
                                onChange={e => {
                                  const newClasses = e.target.checked 
                                    ? [...formData.assigned_classes, c.id]
                                    : formData.assigned_classes.filter(id => id !== c.id);
                                  setFormData({...formData, assigned_classes: newClasses});
                                }}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{c.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="sm:col-span-2 space-y-4">
                        <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Subject Assignment</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                          {allSubjects.map(s => (
                            <label key={s.id} className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                checked={formData.assigned_subjects.includes(s.id)}
                                onChange={e => {
                                  const newSubs = e.target.checked 
                                    ? [...formData.assigned_subjects, s.id]
                                    : formData.assigned_subjects.filter(id => id !== s.id);
                                  setFormData({...formData, assigned_subjects: newSubs});
                                }}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                                {s.name} {s.class_id ? `(${classes.find(c => c.id === s.class_id)?.name})` : ""}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {formData.role === "student" && (
                    <>
                      {/* Class/Section Dropdowns for Students */}
                      <div className="sm:col-span-2 grid grid-cols-2 gap-3 sm:gap-4 p-4 sm:p-6 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                        <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase text-slate-600 dark:text-slate-400 tracking-widest ml-1">
                            Class / Grade
                          </label>
                          <select
                            required={formData.role === 'student'}
                            disabled={editingUser && (editingUser as any).profile_completed && currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin'}
                            className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 cursor-pointer disabled:opacity-50"
                            value={formData.class_id}
                            onChange={(e) => {
                              const selectedClass = classes.find((c) => c.id === e.target.value);
                              setFormData({
                                ...formData,
                                class_id: e.target.value,
                                class: selectedClass?.name || "",
                                section_id: "",
                                section: "",
                              });
                            }}
                          >
                            <option value="">Select Class</option>
                            {classes.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase text-slate-600 dark:text-slate-400 tracking-widest ml-1">
                            Section
                          </label>
                          <select
                            required={formData.role === 'student'}
                            disabled={(!formData.class_id) || (editingUser && (editingUser as any).profile_completed && currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin')}
                            className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 cursor-pointer disabled:opacity-50"
                            value={formData.section_id}
                            onChange={(e) => {
                              const selectedSection = sections.find((s) => s.id === e.target.value);
                              setFormData({
                                ...formData,
                                section_id: e.target.value,
                                section: selectedSection?.name || "",
                              });
                            }}
                          >
                            <option value="">Select Section</option>
                            {sections.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2 grid grid-cols-2 gap-3 sm:gap-4 p-4 sm:p-6 bg-cyan-500/5 border border-cyan-500/10 rounded-3xl">
                        <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase text-cyan-600 dark:text-cyan-500 tracking-widest ml-1">
                            Student ID
                          </label>
                          <input
                            required={formData.role === 'student'}
                            disabled={editingUser && (editingUser as any).profile_completed && currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin'}
                            className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-cyan-500/50 disabled:opacity-50"
                            value={formData.student_id}
                            onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                            placeholder="SID-XXX"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase text-cyan-600 dark:text-cyan-500 tracking-widest ml-1">
                            Roll
                          </label>
                          <input
                            required={formData.role === 'student'}
                            disabled={editingUser && (editingUser as any).profile_completed && currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin'}
                            className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-cyan-500/50 disabled:opacity-50"
                            value={formData.roll_number}
                            onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                            placeholder="01"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2 space-y-4">
                        <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">
                          Guardian Connection
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                          {[
                            { label: "Parent Name", key: "parent_name", placeholder: "Guardian Name" },
                            { label: "Parent Phone", key: "parent_phone", placeholder: "+880..." },
                          ].map((field) => (
                            <div key={field.key} className="space-y-1">
                              <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">
                                {field.label}
                              </label>
                              <input
                                className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50"
                                value={(formData as any)[field.key]}
                                onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                placeholder={field.placeholder}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Additional Metadata Fields */}
                  <div className="sm:col-span-2 space-y-4">
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Personal Data</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Gender</label>
                         <select 
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 cursor-pointer"
                           value={formData.gender}
                           onChange={e => setFormData({...formData, gender: e.target.value})}
                         >
                           <option value="">Select Gender</option>
                           <option value="Male">Male</option>
                           <option value="Female">Female</option>
                           <option value="Other">Other</option>
                         </select>
                       </div>

                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">DOB</label>
                         <input 
                           type="date"
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50"
                           value={formData.dob}
                           onChange={e => setFormData({...formData, dob: e.target.value})}
                         />
                       </div>

                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Blood Group</label>
                         <select 
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 cursor-pointer"
                           value={formData.blood_group}
                           onChange={e => setFormData({...formData, blood_group: e.target.value})}
                         >
                           <option value="">Select Blood Group</option>
                           {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                             <option key={bg} value={bg}>{bg}</option>
                           ))}
                         </select>
                       </div>

                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Religion</label>
                         <select 
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 cursor-pointer"
                           value={formData.religion}
                           onChange={e => setFormData({...formData, religion: e.target.value})}
                         >
                           <option value="">Select Religion</option>
                           <option value="Islam">Islam</option>
                           <option value="Hinduism">Hinduism</option>
                           <option value="Christianity">Christianity</option>
                           <option value="Buddhism">Buddhism</option>
                           <option value="Other">Other</option>
                         </select>
                       </div>

                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Phone</label>
                         <input 
                           type="text"
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50"
                           value={formData.phone}
                           onChange={e => setFormData({...formData, phone: e.target.value})}
                           placeholder="e.g. +880..."
                         />
                       </div>

                       <div className="space-y-1">
                         <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Nationality</label>
                         <input 
                           type="text"
                           className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50"
                           value={formData.nationality}
                           onChange={e => setFormData({...formData, nationality: e.target.value})}
                           placeholder="Bangladeshi"
                         />
                       </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-4">
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-2">Residential Node</h3>
                    <div className="grid grid-cols-1 gap-4 p-6 bg-slate-500/5 border border-slate-500/10 rounded-3xl">
                       <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest ml-1">Address</label>
                          <textarea 
                            className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] font-bold outline-none focus:border-blue-500/50 h-20" 
                            value={formData.address} 
                            onChange={e => setFormData({...formData, address: e.target.value})} 
                            placeholder="Full Address" 
                          />
                       </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-4 border border-slate-200 dark:border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] py-4 bg-cyan-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-500 transition-all shadow-xl shadow-cyan-900/40"
                  >
                    Commit Configuration
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View User Detail Modal */}
      <AnimatePresence>
        {viewUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 backdrop-blur-2xl bg-black/80 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="max-w-4xl w-full bg-[#060812] border border-white/10 rounded-2xl sm:rounded-[3.5rem] overflow-hidden shadow-2xl relative my-auto"
            >
              <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-cyan-600/20 to-transparent pointer-events-none" />
              
              <button 
                onClick={() => setViewUser(null)}
                className="absolute top-4 right-4 sm:top-8 sm:right-8 p-2 sm:p-3 bg-white/5 border border-white/10 rounded-full text-slate-400 hover:text-white transition-all z-20"
              >
                <XCircle className="w-6 h-6" />
              </button>

              <div className="p-6 sm:p-12 relative z-10 max-h-[90vh] overflow-y-auto">
                <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start mb-8 sm:mb-12 text-center sm:text-left">
                   <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-[2.5rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-3xl sm:text-5xl font-black text-indigo-400">
                     {viewUser.avatar ? <img src={viewUser.avatar} className="w-full h-full object-cover rounded-[2.5rem]" /> : viewUser.full_name[0]}
                   </div>
                   <div className="flex-1 space-y-4">
                      <div>
                        <h2 className="text-2xl sm:text-4xl font-black italic text-white uppercase tracking-tighter">{viewUser.full_name}</h2>
                        <div className="flex items-center justify-center sm:justify-start gap-3 mt-2">
                           <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black uppercase text-cyan-400 tracking-widest">{viewUser.role}</span>
                           <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">ID: {viewUser.id?.slice(0, 8)}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                         {[
                           { label: "Email Node", value: viewUser.email, icon: CheckCircle2 },
                           { label: "Contact", value: viewUser.phone || "N/A", icon: Users },
                           { label: "Status", value: viewUser.is_active ? "Active" : "Offline", icon: ShieldCheck }
                         ].map((item, i) => (
                           <div key={i} className="space-y-1">
                             <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
                             <p className="text-xs font-bold text-white truncate">{item.value}</p>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

                {viewUser.role === 'student' && (
                  <div className="space-y-6 sm:space-y-8">
                     <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] bg-white/[0.02] border border-white/5">
                        <h3 className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.3em] mb-4 sm:mb-6">Institutional Metadata</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
                           {[
                             { label: "Class", value: viewUser.class },
                             { label: "Section", value: viewUser.section },
                             { label: "Roll", value: viewUser.roll_number },
                             { label: "Student ID", value: viewUser.student_id },
                             { label: "Reg No", value: viewUser.registration_number },
                             { label: "Shift", value: viewUser.shift },
                             { label: "Group", value: viewUser.group_name },
                             { label: "Origin", value: viewUser.nationality }
                           ].map((s, i) => (
                             <div key={i} className="space-y-1">
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{s.label}</p>
                               <p className="text-sm font-bold text-slate-200">{s.value || "---"}</p>
                             </div>
                           ))}
                        </div>
                     </div>

                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] bg-white/[0.02] border border-white/5">
                          <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] mb-4 sm:mb-6">Biological Ledger</h3>
                          <div className="grid grid-cols-2 gap-4 sm:gap-8">
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Gender</p>
                               <p className="text-sm font-bold text-slate-200">{viewUser.gender || "---"}</p>
                             </div>
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">DOB</p>
                               <p className="text-sm font-bold text-slate-200">{viewUser.dob || "---"}</p>
                             </div>
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Blood Type</p>
                               <p className="text-sm font-bold text-red-500">{viewUser.blood_group || "---"}</p>
                             </div>
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Religion</p>
                               <p className="text-sm font-bold text-slate-200">{viewUser.religion || "---"}</p>
                             </div>
                          </div>
                        </div>
                        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] bg-white/[0.02] border border-white/5">
                          <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-4 sm:mb-6">Guardian Connection</h3>
                          <div className="space-y-4 sm:space-y-6">
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Name</p>
                               <p className="text-sm font-bold text-slate-200">{viewUser.parent_name || "---"}</p>
                             </div>
                             <div>
                               <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Emergency Frequency</p>
                               <p className="text-sm font-bold text-emerald-500">{viewUser.parent_phone || "---"}</p>
                             </div>
                          </div>
                        </div>
                     </div>
                     
                     <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] bg-white/[0.02] border border-white/5">
                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-2">Primary Residence Node</p>
                        <p className="text-sm font-medium text-slate-400 leading-relaxed italic">{viewUser.address || "No address data synchronized."}</p>
                     </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
