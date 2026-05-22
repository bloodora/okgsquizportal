import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Search, Filter, Download, FileText, CheckCircle2, XCircle, Clock, Loader2, User } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion } from "motion/react";
import { format } from "date-fns";

interface Submission {
  id: string;
  user_name: string;
  user_email: string;
  exam_title: string;
  subject_name: string;
  score: number;
  total_marks: number;
  passing_marks: number;
  submitted_at: string;
  status: string;
}

export default function Results() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const { data } = await axios.get("/api/submissions/recent-activity", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSubmissions(data);
      } catch (error) {
        console.error("Failed to fetch results", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [token]);

  const filteredResults = submissions.filter(s => 
    s.user_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.exam_title?.toLowerCase().includes(search.toLowerCase()) ||
    s.subject_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Exam <span className="text-blue-600">Results</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Review and manage student performance across all exams.
            </p>
          </div>
          <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200">
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search students, exams or subjects..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500 transition-all"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100">Student</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100">Exam / Subject</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 text-center">Score</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100">Submitted At</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-100 rounded w-48" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-100 rounded w-12 mx-auto" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                      <td className="px-6 py-4 text-right"><div className="h-6 bg-slate-100 rounded w-20 ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredResults.length > 0 ? (
                  filteredResults.map((sub) => (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={sub.id} 
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600 uppercase border border-blue-200">
                             {sub.user_name?.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 leading-none mb-1">{sub.user_name}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{sub.user_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-900 leading-none mb-1">{sub.exam_title}</p>
                        <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">{sub.subject_name}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-sm font-bold ${Math.round((sub.score / (sub.total_marks || 1)) * 100) >= (sub.passing_marks || 50) ? 'text-emerald-600' : 'text-red-600'}`}>
                          {Math.round((sub.score / (sub.total_marks || 1)) * 100)}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-700">{format(new Date(sub.submitted_at), "MMM d, yyyy")}</span>
                          <span className="text-[10px] text-slate-400 font-medium italic">{format(new Date(sub.submitted_at), "h:mm a")}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                          Math.round((sub.score / (sub.total_marks || 1)) * 100) >= (sub.passing_marks || 50) ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {Math.round((sub.score / (sub.total_marks || 1)) * 100) >= (sub.passing_marks || 50) ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {Math.round((sub.score / (sub.total_marks || 1)) * 100) >= (sub.passing_marks || 50) ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center max-w-xs mx-auto">
                        <FileText className="w-12 h-12 text-slate-200 mb-4" />
                        <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No submission records found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
