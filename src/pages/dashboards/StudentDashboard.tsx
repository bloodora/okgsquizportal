import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../lib/store";
import { cn } from "../../lib/utils";
import DashboardLayout from "../../components/DashboardLayout";
import { motion } from "motion/react";
import { 
  Trophy, 
  Clock, 
  BookOpen, 
  Target, 
  ChevronRight,
  TrendingUp,
  Award,
  Loader2,
  Calendar
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { format } from "date-fns";

function StatCard({ icon: Icon, label, value, color, delay }: any) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow group"
    >
      <div className="flex items-center gap-4">
        <div className={cn("p-4 rounded-xl border", colorClasses[color] || colorClasses.blue)}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        </div>
      </div>
    </motion.div>
  );
}

export default function StudentDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    avgScore: "0%",
    examsTaken: 0,
    upcomingCount: 0,
    achievements: 0
  });
  const [upcomingExams, setUpcomingExams] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { token } = useAuthStore.getState();
        const headers = { Authorization: `Bearer ${token}` };
        
        const [resultsRes, examsRes] = await Promise.all([
          axios.get("/api/submissions/my-results", { headers }),
          axios.get("/api/exams", { headers })
        ]);

        const myResults = resultsRes.data;
        const exams = examsRes.data;
        setResults(myResults);

        // Stats - Filter for published exams
        const publishedExams = exams.filter((e: any) => e.status === 'published');
        
        const avg = myResults.length > 0 
          ? Math.round(myResults.reduce((acc: number, r: any) => acc + ((r.score / (r.total_marks || 1)) * 100), 0) / myResults.length) 
          : 0;
        
        setStats({
          avgScore: `${avg}%`,
          examsTaken: myResults.length,
          upcomingCount: publishedExams.filter((e: any) => new Date(e.end_time) > new Date()).length,
          achievements: Math.floor(myResults.length / 3)
        });

        // Current & Upcoming (Anything not ended yet)
        setUpcomingExams(publishedExams
          .filter((e: any) => new Date(e.end_time) > new Date())
          .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
          .slice(0, 3)
        );

        // Performance Chart Data
        const chartData = myResults.slice(0, 6).reverse().map((r: any) => ({
          name: format(new Date(r.submitted_at), "MMM d"),
          score: Math.round((r.score / (r.total_marks || 1)) * 100)
        }));
        setPerformanceData(chartData.length > 0 ? chartData : [
          { name: "Start", score: 0 }
        ]);

      } catch (err) {
        console.error("Failed to fetch student data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.full_name?.split(' ')[0]}! 👋</h1>
            <p className="text-slate-500 font-medium">Here's what's happening with your studies today.</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 pr-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Class Rank</p>
              <p className="text-lg font-bold text-slate-900 leading-none">Grade {user?.class || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Target} label="Avg Score" value={stats.avgScore} color="blue" delay={0.1} />
          <StatCard icon={BookOpen} label="Completed" value={stats.examsTaken.toString()} color="indigo" delay={0.2} />
          <StatCard icon={Calendar} label="Upcoming" value={stats.upcomingCount.toString()} color="emerald" delay={0.3} />
          <StatCard icon={Award} label="Badges" value={stats.achievements.toString()} color="amber" delay={0.4} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Performance Chart */}
          <motion.div 
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             className="lg:col-span-8 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Learning Progress</h3>
              <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider border border-blue-100">Performance Over Time</div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ color: "#2563EB", fontWeight: "bold" }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Upcoming Exams List */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col"
          >
            <h3 className="text-lg font-bold mb-6 text-slate-900 uppercase tracking-tight">Upcoming Quizzes</h3>
            <div className="space-y-3 flex-1">
              {upcomingExams.length > 0 ? upcomingExams.map((exam, i) => {
                const isLive = new Date(exam.start_time) <= new Date() && new Date(exam.end_time) >= new Date();
                const isAttempted = results.some((r: any) => r.exam_id === exam.id);
                
                const content = (
                  <div className={cn(
                    "p-4 rounded-xl border transition-all group block text-left w-full",
                    isAttempted ? "bg-slate-50 border-slate-100 opacity-80" :
                    isLive 
                      ? "bg-blue-50 border-blue-200 hover:bg-blue-100" 
                      : "bg-white border-slate-100 hover:border-blue-200 hover:bg-slate-50"
                  )}>
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{exam.subject_name || 'General'}</p>
                      {isAttempted ? (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                          ATTEMPTED
                        </span>
                      ) : isLive && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full animate-pulse">
                          LIVE
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">{exam.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-3">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {isAttempted ? "Completed" : isLive ? "Ends " + format(new Date(exam.end_time), "h:mm a") : format(new Date(exam.start_time), "MMM d, h:mm a")}
                    </div>
                  </div>
                );

                if (isAttempted) {
                  return <div key={i}>{content}</div>;
                }

                return (
                  <Link to={`/exam/${exam.id}`} key={i}>
                    {content}
                  </Link>
                );
              }) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-100 rounded-2xl">
                  <Calendar className="w-10 h-10 text-slate-200 mb-3" />
                  <p className="text-sm font-semibold text-slate-400">No upcoming<br/>scheduled quizzes</p>
                </div>
              )}
            </div>
            <Link to="/exams" className="w-full mt-6 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 flex items-center justify-center gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all active:scale-95">
              View All Quizzes <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}

