import { useState, useEffect } from "react";
import axios from "axios";
import { useAuthStore } from "../../lib/store";
import DashboardLayout from "../../components/DashboardLayout";
import { Users, GraduationCap, FileCheck, ShieldAlert, ShieldCheck, Activity, Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    teachers: "0",
    students: "0",
    exams: "0",
    health: "Normal"
  });
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const { token } = useAuthStore.getState();
        const headers = { Authorization: `Bearer ${token}` };
        
        const [usersRes, examsRes] = await Promise.all([
          axios.get("/api/users", { headers }),
          axios.get("/api/exams", { headers })
        ]);

        const allUsers = usersRes.data;
        const allExams = examsRes.data;

        const teacherList = allUsers.filter((u: any) => u.role === 'teacher');
        
        setStats({
          teachers: teacherList.length.toString(),
          students: allUsers.filter((u: any) => u.role === 'student').length.toString(),
          exams: allExams.length.toString(),
          health: "Operational"
        });

        setTeachers(teacherList.slice(0, 5));

      } catch (err) {
        console.error("Admin stats fetch failed", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">School Administration</h1>
            <p className="text-slate-500 font-medium">Institutional oversight and faculty management.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all text-xs uppercase tracking-wider">
               Audit Logs
             </button>
             <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl flex items-center gap-2 font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95">
               <ShieldCheck className="w-4 h-4" />
               <span className="text-xs uppercase tracking-wider">School Settings</span>
             </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: "Active Teachers", value: stats.teachers, icon: GraduationCap, color: "blue" },
            { label: "Total Students", value: stats.students, icon: Users, color: "indigo" },
            { label: "Total Quizzes", value: stats.exams, icon: FileCheck, color: "emerald" },
            { label: "System Health", value: stats.health, icon: Activity, color: "blue" },
          ].map((stat, i) => (
             <div key={i} className="p-5 md:p-6 rounded-2xl md:rounded-[2rem] bg-white border border-slate-200 shadow-sm flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center border",
                  stat.color === 'blue' && "bg-blue-50 text-blue-600 border-blue-100",
                  stat.color === 'indigo' && "bg-indigo-50 text-indigo-600 border-indigo-100",
                  stat.color === 'emerald' && "bg-emerald-50 text-emerald-600 border-emerald-100"
                )}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{stat.value}</h3>
                </div>
             </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm relative overflow-hidden group">
             <h3 className="text-lg font-bold mb-6 text-slate-900 flex items-center gap-2 uppercase tracking-tight">
               Faculty Overview
             </h3>
             <div className="space-y-4">
               {teachers.length > 0 ? teachers.map((teacher, i) => (
                 <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-50 hover:border-blue-100 transition-all hover:bg-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100 text-blue-600 font-bold overflow-hidden shadow-inner">
                        {teacher.avatar ? (
                          <img src={teacher.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          teacher.full_name ? teacher.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "T"
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 tracking-tight leading-none mb-1">{teacher.full_name}</h4>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{teacher.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8 text-right">
                      <div className="hidden sm:block">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Status</p>
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Active</span>
                           <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500 w-full" />
                           </div>
                        </div>
                      </div>
                    </div>
                 </div>
               )) : (
                 <div className="text-center py-12 border-2 border-dashed border-slate-50 rounded-2xl">
                   <p className="text-sm font-semibold text-slate-400">No teachers found in the database.</p>
                 </div>
               )}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100 flex justify-center">
               <button className="text-[11px] font-bold text-slate-400 tracking-widest uppercase hover:text-blue-600 transition-all">View All Staff Members</button>
            </div>
          </div>

          <div className="lg:col-span-4 p-8 rounded-3xl bg-blue-50/50 border border-blue-100 shadow-sm text-center flex flex-col justify-center">
             <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-100">
               <ShieldAlert className="w-8 h-8 text-white" />
             </div>
             <h3 className="text-xl font-bold text-slate-900 mb-2 tracking-tight uppercase">System Logs</h3>
             <p className="text-xs text-slate-500 font-medium leading-relaxed mb-8">
               Role-based access controls and institutional audit logs are active. All administrative actions are recorded for security.
             </p>
             <button className="w-full py-3 bg-white border border-slate-200 rounded-xl text-[11px] font-bold text-slate-600 uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm">
               View Security Audit
             </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
