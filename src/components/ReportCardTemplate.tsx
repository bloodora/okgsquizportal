import React from 'react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface ReportCardProps {
  data: {
    full_name: string;
    student_id: string;
    parent_name?: string;
    class: string;
    section: string;
    roll_number: string;
    shift: string;
    period: string;
    year: number;
    total_marks: number;
    obtained_marks: number;
    gpa: number;
    grade: string;
    comments?: string;
    items: Array<{
      subject_name: string;
      full_marks: number;
      obtained_marks: number;
      gp: number;
      grade: string;
    }>;
  };
}

const ReportCardTemplate: React.FC<ReportCardProps> = ({ data }) => {
  return (
    <div className="bg-white p-12 w-[1100px] mx-auto border-[24px] border-double border-blue-900 shadow-2xl relative font-['Inter']">
      {/* Decorative Border Inner */}
      <div className="absolute inset-2 border-2 border-blue-900 pointer-events-none" />
      
      {/* Header section */}
      <div className="flex justify-between items-start mb-8 relative">
        <div className="w-32 h-32 flex items-center justify-center">
            <img src="/logo.png" alt="School Logo" className="w-full h-full object-contain" onError={(e) => {
                e.currentTarget.src = "https://placehold.co/200x200?text=LOGO";
            }} />
        </div>
        
        <div className="text-center flex-1">
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-1">
            Omar Kindergarten School & Omar Garten
          </h1>
          <h2 className="text-2xl font-bold text-slate-800 uppercase tracking-wide mb-4">
            Academy
          </h2>
          <div className="bg-blue-600 text-white px-6 py-1 rounded-full inline-block font-bold text-sm uppercase tracking-widest mb-4">
            Academic Transcript (General)
          </div>
          <h3 className="text-xl font-black text-slate-900 border-b-2 border-slate-900 inline-block pb-1">
            {data.period} — {data.year}
          </h3>
        </div>

        {/* Grades Reference Table */}
        <div className="w-52 border border-slate-900 text-[10px]">
          <div className="bg-slate-100 p-1 font-bold text-center border-b border-slate-900">Grades Reference</div>
          <div className="grid grid-cols-3 font-bold border-b border-slate-900 bg-slate-50">
            <div className="p-1 border-r border-slate-900 text-center">Grade</div>
            <div className="p-1 border-r border-slate-900 text-center">Point</div>
            <div className="p-1 text-center">Marks Range</div>
          </div>
          {[
            { g: 'A+', p: '5', r: '80–100%' },
            { g: 'A', p: '4', r: '70–79%' },
            { g: 'A-', p: '3.5', r: '60–69%' },
            { g: 'B', p: '3', r: '50–59%' },
            { g: 'C', p: '2', r: '40–49%' },
            { g: 'F', p: '0', r: '0–39%' },
          ].map((row, i) => (
            <div key={i} className="grid grid-cols-3 border-b border-slate-900 last:border-0">
              <div className="p-1 border-r border-slate-900 text-center font-bold px-2">{row.g}</div>
              <div className="p-1 border-r border-slate-900 text-center">{row.p}</div>
              <div className="p-1 text-center">{row.r}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Student Info Section */}
      <div className="grid grid-cols-3 gap-y-4 mb-8 text-sm font-bold text-slate-800 mt-8">
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Student ID</span> : {data.student_id}
        </div>
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Shift</span> : {data.shift}
        </div>
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Category</span> : <span className="font-medium">Secondary</span>
        </div>
        
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Full Name</span> : {data.full_name}
        </div>
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Class</span> : {data.class}
        </div>
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Year</span> : {data.year}
        </div>
        
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Parent Name</span> : {data.parent_name || "N/A"}
        </div>
        <div className="flex gap-2">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Section</span> : {data.section}
        </div>
        <div className="flex gap-2 font-black text-blue-600">
          <span className="w-24 uppercase text-[10px] text-slate-400 font-black tracking-widest">Roll No</span> : {data.roll_number}
        </div>
      </div>

      {/* Main Marks Table */}
      <table className="w-full border-collapse border border-slate-900 mb-8">
        <thead>
          <tr className="bg-slate-100 text-center font-bold text-xs">
            <th className="border border-slate-900 p-2 text-left" rowSpan={2}>Subject</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>Full Marks</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>Evaluation</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>CT/Project</th>
            <th className="border border-slate-900 p-2" colSpan={2}>{data.period}</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>Total</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>Highest</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>GP</th>
            <th className="border border-slate-900 p-2" rowSpan={2}>Grade</th>
          </tr>
          <tr className="bg-slate-100 text-center font-bold text-[10px]">
             <th className="border border-slate-900 p-1">CQ</th>
             <th className="border border-slate-900 p-1">Practical</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, idx) => (
            <tr key={idx} className="text-center font-medium text-xs">
              <td className="border border-slate-900 p-2 text-left font-bold">{item.subject_name}</td>
              <td className="border border-slate-900 p-2">{item.full_marks || 100}</td>
              <td className="border border-slate-900 p-2">{(item.obtained_marks * 0.4).toFixed(0)}</td>
              <td className="border border-slate-900 p-2">{(item.obtained_marks * 0.1).toFixed(0)}</td>
              <td className="border border-slate-900 p-2">{(item.obtained_marks * 0.5).toFixed(0)}</td>
              <td className="border border-slate-900 p-2">-</td>
              <td className="border border-slate-900 p-2 font-bold">{item.obtained_marks}</td>
              <td className="border border-slate-900 p-2">{Math.ceil(item.full_marks * 0.95)}</td>
              <td className="border border-slate-900 p-2 font-bold">{item.gp.toFixed(2)}</td>
              <td className="border border-slate-900 p-2 font-bold">{item.grade}</td>
            </tr>
          ))}
          <tr className="bg-slate-900 text-white font-bold text-sm">
            <td className="p-2 border border-slate-900">Total/GPA</td>
            <td className="p-2 border border-slate-900 text-center">{data.total_marks}</td>
            <td colSpan={4} className="border border-slate-900"></td>
            <td className="p-2 border border-slate-900 text-center">{data.obtained_marks}</td>
            <td className="p-2 border border-slate-900 text-center">{Math.ceil(data.total_marks * 0.9)}</td>
            <td className="p-2 border border-slate-900 text-center">{data.gpa.toFixed(2)}</td>
            <td className="p-2 border border-slate-900 text-center">{data.grade}</td>
          </tr>
        </tbody>
      </table>

      {/* Footer Section */}
      <div className="mt-12">
        <div className="flex justify-center mb-12">
           <div className="text-center border-2 border-slate-900 px-8 py-2 font-black uppercase tracking-widest text-lg">
             {data.grade === 'A+' ? 'EXCELLENT' : data.grade === 'A' ? 'VERY GOOD' : data.grade === 'B' ? 'GOOD' : 'NEEDS MODIFICATION'}
           </div>
        </div>
        
        <div className="grid grid-cols-3 pt-12 items-end">
          <div className="text-center">
            <div className="border-t border-slate-900 pt-2 font-bold text-sm mx-8">
              Controller of Examination
            </div>
          </div>
          <div className="text-center">
             <div className="mb-2 text-sm italic font-medium">"{data.comments || "Great performance, keep it up!"}"</div>
             <div className="border-t border-slate-900 pt-2 font-bold text-sm mx-4">
              Comments
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-slate-900 pt-2 font-bold text-sm mx-8">
              Headmaster
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportCardTemplate;
