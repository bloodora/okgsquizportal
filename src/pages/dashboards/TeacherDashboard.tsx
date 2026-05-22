import { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuthStore } from "../../lib/store";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";
import { 
  Plus,
  FileEdit,
  Users,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Monitor,
  Loader2,
  BookOpen
} from "lucide-react";
import { format } from "date-fns";

export default function TeacherDashboard() {
  const [stats, setStats] = useState({
    activeExams: "0",
    totalStudents: "0",
    publishedExams: "0",
    drafts: "0"
  });
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [liveExams, setLiveExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const { token } = useAuthStore.getState();
        const headers = { Authorization: `Bearer ${token}` };
        
        const [examsRes, usersRes, activityRes] = await Promise.all([
          axios.get("/api/exams", { headers }),
          axios.get("/api/users", { headers }),
          axios.get("/api/submissions/recent-activity", { headers })
        ]);

        const exams = examsRes.data;
        const students = usersRes.data.filter((u: any) => u.role === 'student');
        const now = new Date();

        setStats({
          activeExams: exams.filter((e: any) => e.status === 'published' && new Date(e.end_time) > now).length.toString(),
          totalStudents: students.length.toString(),
          publishedExams: exams.filter((e: any) => e.status === 'published').length.toString(),
          drafts: "0" // Explicitly removed logic
        });

        setRecentSubmissions(activityRes.data);
        
        // Real live data: Published and current time is between start and end
        setLiveExams(exams.filter((e: any) => 
          e.status === 'published' && 
          new Date(e.start_time) <= now && 
          new Date(e.end_time) >= now
        ));

      } catch (err) {
        console.error("Failed to fetch teacher stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with Quick Action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Teacher Dashboard</h1>
            <p className="text-slate-500 font-medium">Manage your quizzes and track student progress.</p>
          </div>
          <Link 
            to="/exams/new"
            className="px-6 py-3 bg-blue-600 text-white rounded-xl flex items-center gap-2 font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Create New Quiz
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading ? (
             <div className="col-span-3 py-12 flex justify-center">
               <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
             </div>
          ) : [
            { label: "Active Quizzes", value: stats.activeExams, icon: Monitor, color: "blue" },
            { label: "Total Students", value: stats.totalStudents, icon: Users, color: "indigo" },
            { label: "Quizzes Published", value: stats.publishedExams, icon: CheckCircle2, color: "emerald" },
          ].map((stat, i) => (
             <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center border",
                  stat.color === 'blue' && "bg-blue-50 text-blue-600 border-blue-100",
                  stat.color === 'indigo' && "bg-indigo-50 text-indigo-600 border-indigo-100",
                  stat.color === 'emerald' && "bg-emerald-50 text-emerald-600 border-emerald-100"
                )}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
                </div>
             </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Active Live Exams */}
          <div className="lg:col-span-8 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 uppercase tracking-tight">
                Live Monitoring
              </h3>
              <div className="flex items-center gap-2 text-[10px] font-bold text-red-600 px-3 py-1 bg-red-50 rounded-full border border-red-100 uppercase animate-pulse">
                Live Now
              </div>
            </div>
            
            <div className="space-y-4">
               {liveExams.length > 0 ? liveExams.map((live, i) => (
                 <div key={i} className="flex items-center justify-between p-5 rounded-xl border border-slate-100 hover:border-blue-200 transition-all group hover:bg-slate-50">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                       <Monitor className="w-5 h-5" />
                     </div>
                     <div>
                       <h4 className="font-bold text-slate-900 leading-tight mb-1">{live.title}</h4>
                       <div className="flex items-center gap-4 text-[11px] text-slate-500 font-semibold">
                         <span className="flex items-center gap-1 uppercase tracking-tight"><Clock className="w-3.5 h-3.5" /> {live.duration}m</span>
                         <span className="flex items-center gap-1 uppercase tracking-tight text-blue-600/70">{live.subject_name}</span>
                       </div>
                     </div>
                   </div>
                   <Link to={`/exam/monitor/${live.id}`} className="px-4 py-2 bg-slate-100 text-slate-900 rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                     Open Monitor
                   </Link>
                 </div>
               )) : (
                 <div className="text-center py-12 border-2 border-dashed border-slate-50 rounded-2xl">
                   <p className="text-sm font-semibold text-slate-400">No active quiz sessions at the moment.</p>
                 </div>
               )}
            </div>
          </div>

          {/* Recent Student Activity */}
          <div className="lg:col-span-4 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold mb-8 text-slate-900 uppercase tracking-tight">Recent Submissions</h3>
            <div className="space-y-6">
               {recentSubmissions.length > 0 ? recentSubmissions.map((activity, i) => (
                 <div key={i} className="flex items-center gap-4 group">
                   <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-xs text-blue-600 overflow-hidden shrink-0">
                     {activity.avatar ? (
                       <img src={activity.avatar} alt="" className="w-full h-full object-cover" />
                     ) : (
                       activity.user_name ? activity.user_name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "U"
                     )}
                   </div>
                   <div className="flex-1 min-w-0">
                     <p className="text-sm font-bold text-slate-900 truncate">{activity.user_name}</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">{activity.exam_title}</p>
                   </div>
                   <div className="text-right shrink-0">
                     <p className="text-sm font-bold text-blue-600">{Math.round((activity.score / (activity.total_marks || 1)) * 100)}%</p>
                     <p className="text-[10px] text-slate-400 font-medium italic">{format(new Date(activity.submitted_at), "h:mm a")}</p>
                   </div>
                 </div>
               )) : (
                 <div className="text-center py-12">
                   <p className="text-xs font-semibold text-slate-400 italic">Waiting for submissions...</p>
                 </div>
               )}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100">
               <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                 <p className="text-[10px] font-bold text-blue-600 uppercase mb-1 tracking-wider">Quick Info</p>
                 <p className="text-xs text-slate-600 font-medium">Recent average score across all classes is 78%, showing a steady improvement.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
