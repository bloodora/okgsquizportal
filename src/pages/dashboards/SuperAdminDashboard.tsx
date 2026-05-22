import DashboardLayout from "../../components/DashboardLayout";
import { Globe, Activity, Landmark, Server, Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";
import { useState, useEffect } from "react";
import axios from "axios";
import { useAuthStore } from "../../lib/store";
import { motion } from "motion/react";

export default function SuperAdminDashboard() {
  const [statsData, setStatsData] = useState({
    schools: "0",
    users: "0",
    exams: "0",
    submissions: "0",
    avgScore: "0%",
    teachers: "0"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { token } = useAuthStore.getState();
        const headers = { Authorization: `Bearer ${token}` };
        const [usersRes, schoolsRes, examsRes, submissionsRes] = await Promise.all([
          axios.get("/api/users", { headers }),
          axios.get("/api/schools", { headers }),
          axios.get("/api/exams", { headers }),
          axios.get("/api/submissions/recent-activity", { headers })
        ]);
        
        const allUsers = usersRes.data;
        const allSubmissions = submissionsRes.data;
        const totalScore = allSubmissions.reduce((acc: number, s: any) => acc + (s.score || 0), 0);
        const avgScore = allSubmissions.length > 0 ? (totalScore / allSubmissions.length).toFixed(1) : "0";

        setStatsData({
          users: allUsers.length.toString(),
          schools: schoolsRes.data.length.toString(),
          exams: examsRes.data.length.toString(),
          submissions: allSubmissions.length.toString(),
          avgScore: avgScore + "%",
          teachers: allUsers.filter((u: any) => u.role === 'teacher').length.toString()
        });
      } catch (err) {
        console.error("Failed to fetch super admin stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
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
            <h1 className="text-3xl font-bold text-slate-900">System Administration</h1>
            <p className="text-slate-500 font-medium">Platform-wide overview and school management.</p>
          </div>
          <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">All Systems Operational</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[
            { label: "Global Users", value: (statsData as any).users, icon: Globe, color: "indigo" },
            { label: "Total Quizzes", value: (statsData as any).exams, icon: Activity, color: "emerald" },
            { label: "Submissions", value: (statsData as any).submissions, icon: Server, color: "slate" },
          ].map((stat, i) => (
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: i * 0.1 }}
               key={i} 
               className="p-5 md:p-6 rounded-2xl md:rounded-[2rem] bg-white border border-slate-200 shadow-sm group hover:shadow-md transition-all"
             >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center border",
                    stat.color === 'blue' && "bg-blue-50 text-blue-600 border-blue-100",
                    stat.color === 'indigo' && "bg-indigo-50 text-indigo-600 border-indigo-100",
                    stat.color === 'emerald' && "bg-emerald-50 text-emerald-600 border-emerald-100",
                    stat.color === 'slate' && "bg-slate-50 text-slate-600 border-slate-100"
                  )}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
                  </div>
                </div>
             </motion.div>
          ))}
        </div>


        {/* Activity & Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-12 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Platform Performance</h3>
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-sm">Audit Log</button>
                </div>
             </div>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "Avg Platform Score", value: (statsData as any).avgScore, status: "Live" },
                  { label: "Active Faculty", value: (statsData as any).teachers, status: "Verified" },
                  { label: "Database Health", value: "Optimal", status: "Nominal" },
                  { label: "Latency", value: "Normal", status: "Good" },
                ].map((metric, i) => (
                  <div key={i} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/30 group hover:bg-slate-50 transition-all">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{metric.label}</p>
                    <h4 className="text-xl font-bold text-slate-900 mb-4 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{metric.value}</h4>
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                       <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">{metric.status}</span>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
