import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X,
  Layers,
  Search,
  Loader2,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface Section {
  id: string;
  name: string;
  class_id: string;
}

interface Class {
  id: string;
  name: string;
  sections?: Section[];
}

import DeleteConfirmationModal from "../components/DeleteConfirmationModal";

export default function Academics() {
  const { token, user } = useAuthStore();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [isEditingClass, setIsEditingClass] = useState<string | null>(null);
  const [isEditingSection, setIsEditingSection] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [showAddClass, setShowAddClass] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ 
    isOpen: boolean; 
    type: "class" | "section"; 
    id: string; 
    name: string;
  }>({
    isOpen: false,
    type: "class",
    id: "",
    name: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/classes", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Fetch sections for all classes
      const classesWithSections = await Promise.all(
        data.map(async (c: Class) => {
          const { data: sections } = await axios.get(`/api/classes/${c.id}/sections`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          return { ...c, sections };
        })
      );
      
      setClasses(classesWithSections);
      if (classesWithSections.length > 0 && !activeClassId) {
        setActiveClassId(classesWithSections[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch academics data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !isAdmin) return;
    try {
      await axios.post("/api/classes", { name: newName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewName("");
      setShowAddClass(false);
      fetchData();
    } catch (err) {
      alert("Failed to add class");
    }
  };

  const handleUpdateClass = async (id: string) => {
    if (!newName.trim() || !isAdmin) {
      setIsEditingClass(null);
      return;
    }
    try {
      await axios.patch(`/api/classes/${id}`, { name: newName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditingClass(null);
      setNewName("");
      fetchData();
    } catch (err) {
      alert("Failed to update class");
    }
  };

  const handleDelete = async () => {
    if (!isAdmin) return;
    try {
      if (deleteModal.type === "class") {
        await axios.delete(`/api/classes/${deleteModal.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (activeClassId === deleteModal.id) setActiveClassId(null);
      } else {
        await axios.delete(`/api/sections/${deleteModal.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setDeleteModal({ ...deleteModal, isOpen: false });
      fetchData();
    } catch (err) {
      alert(`Failed to delete ${deleteModal.type}`);
    }
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClassId || !newName.trim() || !isAdmin) return;
    try {
      await axios.post(`/api/classes/${activeClassId}/sections`, { name: newName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewName("");
      setShowAddSection(false);
      fetchData();
    } catch (err) {
      alert("Failed to add section");
    }
  };

  const handleUpdateSection = async (id: string) => {
    if (!newName.trim() || !isAdmin) {
      setIsEditingSection(null);
      return;
    }
    try {
      await axios.patch(`/api/sections/${id}`, { name: newName }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditingSection(null);
      setNewName("");
      fetchData();
    } catch (err) {
      alert("Failed to update section");
    }
  };

  const activeClass = classes.find(c => c.id === activeClassId);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Academic <span className="text-blue-600">Structure</span></h1>
            <p className="text-slate-500 font-medium text-sm">Organize and manage classes and their respective sections.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Classes Column */}
          <div className="lg:col-span-4 space-y-4">
             <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Class Matrix</h3>
                <button 
                  onClick={() => { setShowAddClass(true); setNewName(""); }}
                  className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
             </div>

             <div className="space-y-2">
                <AnimatePresence>
                  {showAddClass && (
                    <motion.form 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onSubmit={handleAddClass}
                      className="p-4 bg-blue-600 rounded-xl shadow-lg shadow-blue-200 space-y-3"
                    >
                      <input 
                        autoFocus
                        type="text"
                        placeholder="Class Name..."
                        className="w-full bg-white/20 border border-white/20 rounded-lg p-2.5 text-sm font-bold text-white placeholder:text-white/50 outline-none focus:bg-white/30"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <button type="submit" className="flex-1 bg-white text-blue-600 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-slate-50">Create</button>
                        <button type="button" onClick={() => setShowAddClass(false)} className="px-3 py-2 bg-blue-700 text-white rounded-lg text-xs hover:bg-blue-800"><X className="w-4 h-4" /></button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {loading ? (
                  Array(5) .fill(0).map((_, i) => (
                    <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                  ))
                ) : classes.map((c) => (
                  <div key={c.id} className="relative group">
                    <button
                      onClick={() => {
                        setActiveClassId(c.id);
                        setIsEditingClass(null);
                        setIsEditingSection(null);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl font-bold text-sm transition-all border",
                        activeClassId === c.id 
                          ? "bg-white border-blue-600 text-blue-600 shadow-md translate-x-2" 
                          : "bg-white border-slate-100 text-slate-500 hover:border-blue-200 hover:text-slate-900"
                      )}
                    >
                      {isEditingClass === c.id ? (
                        <input 
                          autoFocus
                          className="bg-transparent border-none outline-none font-bold italic w-full"
                          value={newName}
                          onChange={e => setNewName(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleUpdateClass(c.id)}
                        />
                      ) : (
                        <div className="flex items-center gap-3">
                          <BookOpen className={cn("w-4 h-4", activeClassId === c.id ? "text-blue-600" : "text-slate-300")} />
                          {c.name}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-1">
                        {isEditingClass === c.id ? (
                          <>
                            <button onClick={() => handleUpdateClass(c.id)} className="p-1 hover:text-emerald-600"><Check className="w-4 h-4" /></button>
                            <button onClick={() => setIsEditingClass(null)} className="p-1 hover:text-red-500"><X className="w-4 h-4" /></button>
                          </>
                        ) : (
                          <div className={cn("flex items-center gap-1", activeClassId === c.id ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setIsEditingClass(c.id); setNewName(c.name); }}
                              className="p-1.5 hover:bg-blue-50 rounded-lg"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setDeleteModal({ isOpen: true, type: "class", id: c.id, name: c.name }); }}
                              className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <span className="ml-2 px-2 py-0.5 bg-slate-100 text-[10px] rounded-full text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                          {c.sections?.length || 0}
                        </span>
                      </div>
                    </button>
                  </div>
                ))}
             </div>
          </div>

          {/* Sections Column */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full p-20">
                  <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
                  <p className="text-sm font-medium text-slate-500">Syncing structural nodes...</p>
                </div>
              ) : !activeClassId ? (
                <div className="flex flex-col items-center justify-center p-20 opacity-50">
                  <Layers className="w-16 h-16 text-slate-300 mb-4" />
                  <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">Select a class to view partitions</p>
                </div>
              ) : (
                <div className="p-6 sm:p-10 space-y-10">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-50 pb-8">
                      <div>
                        <span className="text-[10px] font-black uppercase text-blue-600 tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                          {activeClass?.name}
                        </span>
                        <h2 className="text-2xl font-black italic text-slate-900 mt-3 uppercase tracking-tighter">Section <span className="text-blue-600">Distribution</span></h2>
                      </div>
                      <button 
                        onClick={() => { setShowAddSection(true); setNewName(""); }}
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                      >
                        <Plus className="w-4 h-4" /> New Section
                      </button>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <AnimatePresence>
                        {showAddSection && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-6 bg-blue-50 border-2 border-dashed border-blue-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-4"
                          >
                             <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                                <Layers className="w-6 h-6" />
                             </div>
                             <div>
                                <h4 className="font-bold text-blue-900 text-sm italic">New Partition Name</h4>
                                <input 
                                  autoFocus
                                  className="mt-2 w-full bg-white border border-blue-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 shadow-inner text-center"
                                  placeholder="e.g. Venus"
                                  value={newName}
                                  onChange={e => setNewName(e.target.value)}
                                />
                             </div>
                             <div className="flex gap-2 w-full">
                                <button onClick={handleAddSection} className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-200">Initialize</button>
                                <button onClick={() => setShowAddSection(false)} className="px-4 py-3 bg-white border border-blue-200 text-blue-600 rounded-xl uppercase font-black text-[10px] hover:bg-slate-50 transition-colors">Cancel</button>
                             </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {activeClass?.sections?.length === 0 && !showAddSection ? (
                        <div className="col-span-full py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center opacity-50">
                           <AlertCircle className="w-10 h-10 text-slate-300 mb-4" />
                           <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No segments found in this sector</p>
                        </div>
                      ) : activeClass?.sections?.map((s) => (
                        <motion.div 
                          layout
                          key={s.id}
                          className="group p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-slate-100 transition-all flex items-center justify-between"
                        >
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors">
                                 {isEditingSection === s.id ? <Check className="w-5 h-5 text-emerald-500" /> : <Layers className="w-5 h-5" />}
                              </div>
                              <div>
                                 {isEditingSection === s.id ? (
                                   <input 
                                     autoFocus
                                     className="bg-transparent border-none outline-none font-bold italic text-slate-900 border-b border-blue-500"
                                     value={newName}
                                     onChange={e => setNewName(e.target.value)}
                                     onKeyDown={e => e.key === 'Enter' && handleUpdateSection(s.id)}
                                   />
                                 ) : (
                                   <h4 className="font-bold text-slate-800 text-base uppercase tracking-tight">{s.name}</h4>
                                 )}
                                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Partition ID: {s.id.slice(0, 8)}</p>
                              </div>
                           </div>

                           <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {isEditingSection === s.id ? (
                                <>
                                  <button onClick={() => setIsEditingSection(null)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-4 h-4" /></button>
                                  <button onClick={() => handleUpdateSection(s.id)} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Check className="w-4 h-4" /></button>
                                </>
                              ) : (
                                <>
                                  <button 
                                    onClick={() => { setIsEditingSection(s.id); setNewName(s.name); }}
                                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => setDeleteModal({ isOpen: true, type: "section", id: s.id, name: s.name })}
                                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                           </div>
                        </motion.div>
                      ))}
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <DeleteConfirmationModal 
        isOpen={deleteModal.isOpen}
        itemName={deleteModal.name}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDelete}
        title={deleteModal.type === "class" ? "Delete Class" : "Delete Section"}
      />
    </DashboardLayout>
  );
}
