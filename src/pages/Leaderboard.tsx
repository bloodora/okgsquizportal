import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Trophy, Medal, Crown, Star, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion } from "motion/react";

interface LeaderboardEntry {
  id: string;
  full_name: string;
  avatar?: string;
  avgScore: number;
  quizzesTaken: number;
  rank: number;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data } = await axios.get("/api/analytics/leaderboard", config);

        const leaderboardData = data.map((entry: any, index: number) => ({
          id: entry.id,
          full_name: entry.full_name,
          avatar: entry.avatar,
          quizzesTaken: entry.quizzes_taken,
          avgScore: Math.round(entry.avg_score || 0),
          rank: index + 1
        }));

        setEntries(leaderboardData);
      } catch (error) {
        console.error("Failed to fetch leaderboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [token]);

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 bg-blue-600 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-xl shadow-blue-100 mb-6"
          >
            <Trophy className="w-10 h-10" />
          </motion.div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 font-sans">
            Student <span className="text-blue-600">Leaderboard</span>
          </h1>
          <p className="text-slate-500 font-medium text-sm">
            Celebrating the top academic achievers in our school community.
          </p>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Calculating Rank...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end py-10">
              {/* Second Place */}
              {entries[1] && (
                <div className="order-2 md:order-1 pt-12">
                   <div className="flex flex-col items-center">
                     <div className="relative mb-4">
                       <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                          <span className="text-2xl font-bold text-slate-400">{entries[1].full_name[0]}</span>
                       </div>
                       <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-slate-400 rounded-full border-4 border-white flex items-center justify-center">
                          <Medal className="w-4 h-4 text-white" />
                       </div>
                     </div>
                     <div className="text-center">
                       <h3 className="font-bold text-slate-900 truncate max-w-[150px]">{entries[1].full_name}</h3>
                       <p className="text-sm font-bold text-slate-500">{entries[1].avgScore}% Score</p>
                     </div>
                     <div className="mt-4 w-full h-24 bg-slate-100 rounded-t-3xl flex items-center justify-center">
                        <span className="text-3xl font-black text-slate-300">2nd</span>
                     </div>
                   </div>
                </div>
              )}

              {/* First Place */}
              {entries[0] && (
                <div className="order-1 md:order-2">
                   <div className="flex flex-col items-center">
                     <motion.div 
                       animate={{ y: [0, -10, 0] }}
                       transition={{ repeat: Infinity, duration: 3 }}
                       className="relative mb-6"
                     >
                       <Crown className="w-10 h-10 text-amber-500 absolute -top-8 left-1/2 -translate-x-1/2 drop-shadow-md" />
                       <div className="w-32 h-32 rounded-full bg-blue-100 border-4 border-white shadow-2xl flex items-center justify-center overflow-hidden">
                          <span className="text-4xl font-bold text-blue-600">{entries[0].full_name[0]}</span>
                       </div>
                       <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-500 rounded-full border-4 border-white flex items-center justify-center">
                          <Trophy className="w-5 h-5 text-white" />
                       </div>
                     </motion.div>
                     <div className="text-center">
                       <h3 className="text-xl font-black text-slate-900 truncate max-w-[200px]">{entries[0].full_name}</h3>
                       <p className="text-lg font-bold text-blue-600">{entries[0].avgScore}% Score</p>
                     </div>
                     <div className="mt-4 w-full h-40 bg-blue-600 rounded-t-3xl flex items-center justify-center shadow-lg">
                        <span className="text-5xl font-black text-blue-400/50">1st</span>
                     </div>
                   </div>
                </div>
              )}

              {/* Third Place */}
              {entries[2] && (
                <div className="order-3 pt-20">
                   <div className="flex flex-col items-center">
                     <div className="relative mb-4">
                       <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                          <span className="text-2xl font-bold text-amber-600">{entries[2].full_name[0]}</span>
                       </div>
                       <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-amber-700 rounded-full border-4 border-white flex items-center justify-center">
                          <Medal className="w-4 h-4 text-white" />
                       </div>
                     </div>
                     <div className="text-center">
                       <h3 className="font-bold text-slate-900 truncate max-w-[150px]">{entries[2].full_name}</h3>
                       <p className="text-sm font-bold text-slate-500">{entries[2].avgScore}% Score</p>
                     </div>
                     <div className="mt-4 w-full h-16 bg-amber-50 rounded-t-3xl flex items-center justify-center border-x border-t border-amber-100/50">
                        <span className="text-2xl font-black text-amber-200">3rd</span>
                     </div>
                   </div>
                </div>
              )}
            </div>

            {/* Rest of students */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="divide-y divide-slate-100">
                  {entries.slice(3).length > 0 ? entries.slice(3).map((entry, index) => (
                    <div key={entry.id} className="p-5 flex items-center gap-6 hover:bg-slate-50 transition-colors group">
                       <div className="w-8 text-center font-black text-slate-300 group-hover:text-blue-200 transition-colors">
                          {entry.rank}
                       </div>
                       <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center font-bold text-xs text-slate-500 border border-slate-100">
                          {entry.full_name[0]}
                       </div>
                       <div className="flex-1">
                          <h4 className="font-bold text-slate-900">{entry.full_name}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{entry.quizzesTaken} Quizzes Attempted</p>
                       </div>
                       <div className="flex items-center gap-6">
                          <div className="text-right">
                             <p className="text-lg font-black text-slate-900 leading-none">{entry.avgScore}%</p>
                             <p className="text-[10px] text-slate-400 font-bold uppercase">Avg Score</p>
                          </div>
                          <div className="flex flex-col items-center justify-center p-1 bg-emerald-50 rounded-lg text-emerald-600">
                             <ArrowUpCircle className="w-4 h-4" />
                          </div>
                       </div>
                    </div>
                  )) : (
                    <div className="py-12 text-center">
                       <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic">Complete more quizzes to appear here!</p>
                    </div>
                  )}
               </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
