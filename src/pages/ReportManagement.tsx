import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '../lib/store';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from "../components/DashboardLayout";
import { 
  Users, 
  FileText, 
  ChevronRight, 
  Plus, 
  Search, 
  BookOpen, 
  Award,
  Loader2,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function ReportManagement() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [period, setPeriod] = useState("1st Term Final");
  const [year, setYear] = useState(new Date().getFullYear());
  const { token } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await axios.get("/api/users", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudents(data.filter((u: any) => u.role === 'student'));
      } catch (error) {
        console.error("Failed to fetch students", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [token]);

  const handleGenerateReport = async (studentId: string) => {
    setIsGenerating(true);
    try {
      // 1. Fetch all submissions for this student to aggregate
      const { data: results } = await axios.get(`/api/submissions/student/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (results.length === 0) {
        alert("This student has no exam results to generate a report from.");
        setIsGenerating(false);
        return;
      }

      // Group by subject and calculate best score or average
      const subjectMap: Record<string, any> = {};
      results.forEach((r: any) => {
        if (!subjectMap[r.subject_name]) {
          subjectMap[r.subject_name] = {
            subject_name: r.subject_name,
            obtained_marks: 0,
            full_marks: 0,
            count: 0
          };
        }
        subjectMap[r.subject_name].obtained_marks += r.score;
        subjectMap[r.subject_name].full_marks += r.total_marks;
        subjectMap[r.subject_name].count += 1;
      });

      const items = Object.values(subjectMap).map((item: any) => {
        const percentage = (item.obtained_marks / item.full_marks) * 100;
        let grade = 'F';
        let gp = 0;
        if (percentage >= 80) { grade = 'A+'; gp = 5; }
        else if (percentage >= 70) { grade = 'A'; gp = 4; }
        else if (percentage >= 60) { grade = 'A-'; gp = 3.5; }
        else if (percentage >= 50) { grade = 'B'; gp = 3; }
        else if (percentage >= 40) { grade = 'C'; gp = 2; }

        return {
          subject_name: item.subject_name,
          full_marks: 100, // Normalized for report
          obtained_marks: Math.round(percentage),
          gp,
          grade
        };
      });

      await axios.post("/api/reports/generate", {
        user_id: studentId,
        period,
        year,
        items,
        comments: "Academic performance evaluation based on term exams."
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("Report generated successfully!");
      navigate("/reports");
    } catch (error) {
      console.error("Report Generation Failed", error);
    } finally {
      setIsGenerating(false);
      setSelectedStudent(null);
    }
  };

  const filteredStudents = students.filter(s => 
    s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id?.includes(search)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
              Generate Report Cards
            </h1>
            <p className="text-slate-500 font-medium">
              Select a student to generate their academic transcript
            </p>
          </div>

          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl w-full md:w-80 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-sm shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student, idx) => (
            <motion.div 
              key={student.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  <img 
                    src={student.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.full_name}`} 
                    alt={student.full_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 leading-tight mb-1">{student.full_name}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{student.student_id}</p>
                </div>
              </div>

              <div className="space-y-2 mb-6">
                 <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400 uppercase tracking-tight">Class</span>
                    <span className="text-slate-700 font-bold">{student.class} ({student.section})</span>
                 </div>
                 <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400 uppercase tracking-tight">Roll</span>
                    <span className="text-slate-700 font-bold">{student.roll_number}</span>
                 </div>
              </div>

              <button 
                onClick={() => setSelectedStudent(student)}
                className="w-full py-3 bg-blue-50 text-blue-600 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-blue-600 hover:text-white transition-all border border-blue-100"
              >
                Generate Report
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Generation Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 min-h-screen">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => !isGenerating && setSelectedStudent(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden my-auto"
            >
              <div className="text-center mb-6 sm:mb-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                  <FileText className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">Report Configuration</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  Generate official academic transcript for <span className="text-blue-600 font-bold">{selectedStudent.full_name}</span>
                </p>
              </div>

              <div className="space-y-4 sm:space-y-6 mb-8 sm:mb-10 max-h-[40vh] overflow-y-auto">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Period</label>
                  <select 
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all font-bold text-sm text-slate-800"
                  >
                    <option>1st Term Final</option>
                    <option>2nd Term Final</option>
                    <option>Annual Exam</option>
                    <option>Monthly Progress - May</option>
                    <option>Monthly Progress - June</option>
                  </select>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Year</label>
                   <input 
                    type="number"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value))}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all font-bold text-sm text-slate-800"
                   />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => handleGenerateReport(selectedStudent.id)}
                  disabled={isGenerating}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {isGenerating ? "Processing..." : "Confirm & Generate"}
                </button>
                <button 
                  onClick={() => setSelectedStudent(null)}
                  disabled={isGenerating}
                  className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
