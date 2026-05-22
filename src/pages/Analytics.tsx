import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Activity, BarChart3, PieChart, TrendingUp, Users, BookOpen, Award, Target, Loader2 } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  Cell
} from "recharts";

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [overviewRes, trendsRes, subjectsRes] = await Promise.all([
          axios.get("/api/analytics/overview", config),
          axios.get("/api/analytics/trends", config),
          axios.get("/api/analytics/subjects", config),
        ]);
        setOverview(overviewRes.data);
        setTrends(trendsRes.data);
        setSubjects(subjectsRes.data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
        setError("Failed to load real-time analytics data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchAnalytics();
  }, [token]);

  if (error) {
    return (
      <DashboardLayout>
        <div className="h-[500px] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
            <Activity className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Analytics Sync Failed</h2>
          <p className="text-slate-500 max-w-sm mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
          >
            Retry Connection
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-sans">
              Performance <span className="text-blue-600">Analytics</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Visual insights into student progress and institutional trends.
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-600 text-xs font-bold shadow-sm">
               <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse" /> Live DB Sync
             </div>
          </div>
        </div>

        {loading ? (
          <div className="h-[500px] flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Aggregating records...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Total Students", value: overview?.totalStudents || 0, icon: Users, trend: overview?.totalStudents > 0 ? "Live" : "No Data", color: "blue" },
                { label: "Avg. Score", value: `${overview?.avgScore || 0}`, icon: Target, trend: "Mean", color: "emerald" },
                { label: "Quizzes Taken", value: overview?.totalQuizzes || 0, icon: BookOpen, trend: "Global", color: "indigo" },
                { label: "Pass Rate", value: `${overview?.passRate || 0}%`, icon: Award, trend: "Success", color: "amber" },
              ].map((stat, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={i}
                  className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
                >
                   <div className="flex items-center justify-between mb-4">
                     <div className={cn(
                       "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                       stat.color === 'blue' ? "bg-blue-50 text-blue-600" :
                       stat.color === 'emerald' ? "bg-emerald-50 text-emerald-600" :
                       stat.color === 'indigo' ? "bg-indigo-50 text-indigo-600" :
                       "bg-amber-50 text-amber-600"
                     )}>
                        <stat.icon className="w-6 h-6" />
                     </div>
                     <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg uppercase tracking-wider">{stat.trend}</span>
                   </div>
                   <h4 className="text-3xl font-bold text-slate-900 tracking-tight mb-0.5">{stat.value}</h4>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="lg:col-span-2 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm"
              >
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                     <TrendingUp className="text-blue-600 w-5 h-5" /> Student Enrollment Trend
                   </h3>
                   <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last 30 Days</div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        fontWeight={600}
                        tickLine={false} 
                        axisLine={false} 
                        dy={10}
                        tickFormatter={(str) => {
                          const date = new Date(str);
                          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        }}
                      />
                      <YAxis 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        fontWeight={600}
                        tickLine={false} 
                        axisLine={false} 
                        dx={-10}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { 
                          weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' 
                        })}
                      />
                      <Area 
                         type="monotone" 
                         dataKey="count" 
                         name="New Students"
                         stroke="#2563EB" 
                         strokeWidth={3}
                         fillOpacity={1} 
                         fill="url(#colorCount)" 
                         dot={{ r: 4, fill: "#2563EB", strokeWidth: 2, stroke: "#fff" }}
                         activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm"
              >
                <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                   <Target className="text-indigo-600 w-5 h-5" /> Score by Subject
                </h3>
                <div className="space-y-6">
                   {subjects.length > 0 ? subjects.map((item, i) => (
                     <div key={i} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                           <span className="text-slate-500">{item.subject}</span>
                           <span className="text-slate-900">{Math.round(item.averageScore)}%</span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                           <motion.div 
                             initial={{ width: 0 }}
                             animate={{ width: `${item.averageScore}%` }}
                             transition={{ duration: 1, delay: i * 0.1 }}
                             className="h-full rounded-full shadow-sm bg-blue-600" 
                           />
                        </div>
                     </div>
                   )) : (
                     <div className="py-12 text-center">
                        <BarChart3 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No subject data found</p>
                     </div>
                   )}
                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-50">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <Award className="w-5 h-5 text-amber-500" />
                    <p className="text-[10px] font-bold text-slate-500 leading-tight uppercase tracking-wider">
                      Subject performance is derived from current submitted exam records.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
