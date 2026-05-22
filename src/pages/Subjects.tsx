import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { BookOpen, Plus, Trash2, Search, Loader2, Edit3 } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";

interface Subject {
  id: string;
  name: string;
  class_id?: string;
}

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [newSubject, setNewSubject] = useState("");
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false,
    id: "",
    name: ""
  });
  
  const { token, user } = useAuthStore();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const fetchSubjects = async () => {
    try {
      const { data } = await axios.get("/api/subjects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(data);
    } catch (error) {
      console.error("Failed to fetch subjects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    try {
      if (editingSubject) {
        await axios.put(`/api/subjects/${editingSubject.id}`, { name: newSubject }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post("/api/subjects", { name: newSubject }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setNewSubject("");
      setEditingSubject(null);
      setShowModal(false);
      fetchSubjects();
    } catch (error) {
      alert("Failed to save subject");
    }
  };

  const handleEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setNewSubject(subject.name);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/subjects/${deleteModal.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeleteModal({ isOpen: false, id: "", name: "" });
      fetchSubjects();
    } catch (error) {
      alert("Failed to delete subject");
    }
  };

  const filteredSubjects = subjects.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    
    // Role-based filtering
    if (!isAdmin && user?.role === "teacher") {
      const assigned = user.assigned_subjects || [];
      return matchesSearch && assigned.includes(s.id);
    }
    
    return matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter text-slate-900 uppercase">
              Curriculum <span className="text-blue-600">Core</span>
            </h1>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mt-1">
              Modular subject management node.
            </p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => { setEditingSubject(null); setNewSubject(""); setShowModal(true); }}
              className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 active:scale-95 border-b-4 border-slate-700"
            >
              <Plus className="w-5 h-5" />
              Provision Subject
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Subjects</p>
            <p className="text-3xl font-black italic text-slate-900 tracking-tighter">{subjects.length}</p>
          </div>
          <div className="p-6 bg-blue-600 rounded-3xl shadow-xl shadow-blue-100">
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1">Active Modules</p>
            <p className="text-3xl font-black italic text-white tracking-tighter">{subjects.length}</p>
          </div>
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Curriculum Version</p>
            <p className="text-3xl font-black italic text-slate-900 tracking-tighter">1.2.0</p>
          </div>
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
            <p className="text-sm font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2 mt-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Synchronized
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50 overflow-hidden p-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search database..."
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-slate-900 placeholder:text-slate-300"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest animate-pulse">Syncing Subject Nodes...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSubjects.map((subject, i) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  key={subject.id}
                  className="p-8 rounded-[2rem] bg-[#FDFDFF] border border-slate-50 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-50 transition-all group relative border-b-4 border-b-slate-100"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-white shadow-inner flex items-center justify-center group-hover:scale-110 transition-transform">
                      <BookOpen className="w-8 h-8 text-blue-600" />
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEdit(subject)}
                          className="p-3 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, id: subject.id, name: subject.name })}
                          className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-black italic text-slate-900 mb-2 uppercase tracking-tight">{subject.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {subject.id?.slice(0, 8)}</span>
                    <span className="w-1 h-1 bg-slate-200 rounded-full" />
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Verified</span>
                  </div>
                </motion.div>
              ))}
              
              {filteredSubjects.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <p className="text-slate-400 font-black uppercase tracking-widest">Zero nodes detected.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <DeleteConfirmationModal 
        isOpen={deleteModal.isOpen}
        itemName={deleteModal.name}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDelete}
        title="Delete Subject"
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 relative"
            >
              <h2 className="text-xl font-bold text-slate-900 mb-6">{editingSubject ? 'Edit Subject' : 'Add New Subject'}</h2>
              
              <form onSubmit={handleSaveSubject} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1">Subject Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Mathematics"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900"
                    value={newSubject}
                    onChange={e => setNewSubject(e.target.value)}
                    autoFocus
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => { setShowModal(false); setEditingSubject(null); }}
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-100 hover:bg-blue-700 transition-all"
                  >
                    {editingSubject ? 'Update Subject' : 'Save Subject'}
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
