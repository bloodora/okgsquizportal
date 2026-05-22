import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

export default function AccessDenied() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full p-12 rounded-3xl bg-white border border-slate-200 shadow-xl text-center"
      >
        <div className="w-24 h-24 rounded-3xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-8 shadow-sm">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">
          Access <span className="text-red-500">Denied</span>
        </h1>
        
        <p className="text-slate-500 font-medium mb-10 leading-relaxed">
          You don't have the required permissions to view this page. Please contact your school administrator if you think this is a mistake.
        </p>
        
        <button 
          onClick={() => navigate(-1)}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Go Back
        </button>
      </motion.div>
    </div>
  );
}
