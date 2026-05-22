import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '../lib/store';
import { useReactToPrint } from 'react-to-print';
import { ChevronLeft, Download, Printer, FileText, Loader2 } from 'lucide-react';
import ReportCardTemplate from '../components/ReportCardTemplate';
import { motion } from 'motion/react';
import DashboardLayout from "../components/DashboardLayout";

export default function ReportDetails() {
  const { id } = useParams();
  const { token } = useAuthStore();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const componentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await axios.get(`/api/reports/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setReport(data);
      } catch (error) {
        console.error("Failed to fetch report", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id, token]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `ReportCard_${report?.student_id}_${report?.period}`,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <FileText className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Report Not Found</h2>
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 font-bold flex items-center gap-2">
          <ChevronLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-20">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 print:hidden">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-bold transition-colors group"
          >
            <div className="p-2 bg-white rounded-xl border border-slate-200 group-hover:border-blue-200 transition-all shadow-sm">
              <ChevronLeft className="w-5 h-5" />
            </div>
            <span>Back to Reports</span>
          </button>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={() => handlePrint()}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]"
            >
              <Download className="w-4 h-4" /> Download
            </button>
            <button 
              onClick={() => handlePrint()}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>
        </div>

        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center overflow-x-auto min-h-[600px] bg-slate-200/30 rounded-[2.5rem] p-4 sm:p-12 border border-slate-100"
        >
            <div ref={componentRef} className="bg-white shadow-2xl origin-top sm:scale-100 scale-[0.7] xs:scale-[0.8] md:scale-100">
                 <ReportCardTemplate data={report} />
             </div>
        </motion.div>
        
        <div className="text-center text-slate-400 font-medium text-[10px] uppercase tracking-widest mt-8">
          Official Academic Record &copy; {new Date().getFullYear()} School Management System
        </div>
      </div>
    </DashboardLayout>
  );
}
