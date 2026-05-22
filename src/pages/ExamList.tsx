import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock, Target, ChevronRight, Loader2, Plus, Calendar, BookOpen, Trash2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { format } from "date-fns";
import { cn } from "../lib/utils";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";

export default function ExamList() {
  const [exams, setExams] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState("all");
  const { user, token } = useAuthStore();
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false,
    id: "",
    name: ""
  });

  const fetchExams = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [examsRes, resultsRes, classesRes] = await Promise.all([
        axios.get("/api/exams", { headers }),
        user?.role === "student" ? axios.get("/api/submissions/my-results", { headers }) : Promise.resolve({ data: [] }),
        (user?.role !== 'student') ? axios.get("/api/classes", { headers }) : Promise.resolve({ data: [] })
      ]);
      setExams(examsRes.data);
      setResults(resultsRes.data);
      setClasses(classesRes.data);
    } catch (error) {
      console.error("Failed to fetch exams", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [token, user?.role]);

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/exams/${deleteModal.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeleteModal({ isOpen: false, id: "", name: "" });
      fetchExams();
    } catch (err) {
      alert("Failed to delete quiz.");
    }
  };

  const filteredExams = user?.role === "student" 
    ? exams.filter(e => e.status === "published")
    : selectedClassId === "all" 
      ? exams 
      : exams.filter(e => e.target_class_id === selectedClassId);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{user?.role === 'student' ? 'Your Class Quizzes' : 'Quiz Hall'}</h1>
            <p className="text-slate-500 font-medium">
              {user?.role === 'student' 
                ? `Active quizzes for your class assignments.`
                : 'Browse and participate in active school quizzes.'}
            </p>
          </div>
          {(user?.role === "teacher" || user?.role === "admin" || user?.role === "super_admin") && (
            <div className="flex items-center gap-4 w-full sm:w-auto">
               <select 
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="flex-1 sm:w-48 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-blue-500 transition-all cursor-pointer text-slate-600"
              >
                <option value="all">All Classes</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <Link to="/exams/new" className="whitespace-nowrap px-6 py-3 bg-blue-600 text-white rounded-xl flex items-center gap-2 font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95">
                <Plus className="w-5 h-5" />
                New Quiz
              </Link>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Loading Available Quizzes...</p>
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="p-10 md:p-20 bg-white border border-slate-200 rounded-3xl text-center shadow-sm">
             <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
               <FileText className="w-8 h-8 md:w-10 md:h-10 text-slate-300" />
             </div>
             <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">No Quizzes Found</h3>
             <p className="text-slate-500 max-w-sm mx-auto">
               {user?.role === 'student' 
                ? 'No quizzes are currently scheduled for your class.'
                : 'The quiz hall is currently quiet. Check back later for new assignments.'}
             </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => {
              const isAttempted = results.some(r => r.exam_id === exam.id);
              
              return (
                <div 
                  key={exam.id}
                  className="group bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                      isAttempted ? "bg-slate-50 text-slate-400 border-slate-100" :
                      exam.status === "published" 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-amber-50 text-amber-600 border-amber-100"
                    )}>
                      {isAttempted ? "Attempted" : user?.role === "student" ? "Active" : exam.status}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <BookOpen className="w-3.5 h-3.5" />
                      {exam.subject_name || "General"}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight mb-1">
                      {exam.title}
                    </h3>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest px-2 py-0.5 bg-blue-50 rounded">
                         {exam.class_name || "All Classes (Global)"}
                       </span>
                       {exam.section_name && (
                         <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest px-2 py-0.5 bg-indigo-50 rounded">
                           Sec: {exam.section_name}
                         </span>
                       )}
                    </div>
                  </div>
                  
                  <p className="text-slate-500 text-sm mb-8 line-clamp-2 leading-relaxed">
                    {exam.description || "Take this quiz to test your knowledge and track your learning progress."}
                  </p>

                  <div className="mt-auto pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                        <Clock className="w-4 h-4 text-blue-500/70" />
                        <span>{exam.duration} Minutes</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-indigo-600 uppercase tracking-tight">
                        <Target className="w-4 h-4" />
                        <span>{exam.total_marks} Marks</span>
                      </div>
                    </div>
                    
                    {user?.role === "student" ? (
                      isAttempted ? (
                        <Link 
                          to={`/results`} // Or some specific result page if it existed for this exam
                          className="w-full py-3 bg-slate-100 text-slate-400 flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-slate-200 transition-all shadow-sm"
                        >
                          View Result <FileText className="w-4 h-4" />
                        </Link>
                      ) : (
                        <Link 
                          to={`/exam/${exam.id}`}
                          className="w-full py-3 bg-blue-600 text-white flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]"
                        >
                          Start Quiz <ChevronRight className="w-4 h-4" />
                        </Link>
                      )
                    ) : (
                       <div className="flex items-center justify-between">
                         <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                           <Calendar className="w-3.5 h-3.5" />
                           {format(new Date(exam.created_at), "MMM d, yyyy")}
                         </div>
                         <div className="flex gap-2">
                           <button 
                             onClick={() => setDeleteModal({ isOpen: true, id: exam.id, name: exam.title })}
                             className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                           {exam.status === "draft" && (
                             <button 
                              onClick={async (e) => {
                                e.preventDefault();
                                try {
                                  await axios.patch(`/api/exams/${exam.id}/status`, { status: 'published' }, {
                                    headers: { Authorization: `Bearer ${token}` }
                                  });
                                  setExams(exams.map(ex => ex.id === exam.id ? { ...ex, status: 'published' } : ex));
                                } catch (err) {
                                  console.error("Failed to publish exam", err);
                                }
                              }}
                              className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                             >
                               Publish
                             </button>
                           )}
                           {exam.status === "published" && (
                             <button 
                              onClick={async (e) => {
                                e.preventDefault();
                                try {
                                  await axios.patch(`/api/exams/${exam.id}/status`, { status: 'closed' }, {
                                    headers: { Authorization: `Bearer ${token}` }
                                  });
                                  setExams(exams.map(ex => ex.id === exam.id ? { ...ex, status: 'closed' } : ex));
                                } catch (err) {
                                  console.error("Failed to close exam", err);
                                }
                              }}
                              className="px-3 py-1.5 bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-amber-100 hover:bg-amber-600 hover:text-white transition-all shadow-sm"
                             >
                               Close
                             </button>
                           )}
                         </div>
                       </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <DeleteConfirmationModal 
        isOpen={deleteModal.isOpen}
        itemName={deleteModal.name}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDelete}
        title="Delete Quiz"
      />
    </DashboardLayout>
  );
}
