import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, AlertTriangle, X } from "lucide-react";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  itemName: string;
  loading?: boolean;
}

export default function DeleteConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  itemName,
  loading 
}: DeleteConfirmationModalProps) {
  const [confirmText, setConfirmText] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (confirmText === "DELETE") {
      onConfirm();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl relative border border-slate-100"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
                <AlertTriangle className="w-10 h-10" />
              </div>
              
              <h2 className="text-2xl font-black italic uppercase tracking-tighter text-slate-900 mb-2">
                Dangerous <span className="text-red-500">Operation</span>
              </h2>
              <p className="text-slate-500 font-medium mb-8">
                You are about to delete <span className="text-slate-900 font-bold italic">"{itemName}"</span>. This action is irreversible and will purge all sub-nodes.
              </p>

              <div className="w-full space-y-4 mb-8">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block text-left ml-4">
                  Type <span className="text-red-500 font-black">DELETE</span> to confirm access
                </label>
                <input 
                  type="text"
                  placeholder="DELETE"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-center font-black tracking-[0.2em] uppercase focus:border-red-500/50 outline-none transition-all placeholder:text-slate-200"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
                  autoFocus
                />
              </div>

              <div className="flex w-full gap-4">
                <button 
                  onClick={onClose}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                >
                  Abort
                </button>
                <button 
                  disabled={confirmText !== "DELETE" || loading}
                  onClick={handleConfirm}
                  className={`flex-1 py-4 bg-red-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest transition-all active:scale-95 shadow-xl shadow-red-100 flex items-center justify-center gap-2 ${confirmText !== "DELETE" ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:bg-red-600'}`}
                >
                  <Trash2 className="w-4 h-4" />
                  Terminate Node
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
