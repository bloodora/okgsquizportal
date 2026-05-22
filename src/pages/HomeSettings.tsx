import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Plus, 
  Trash2, 
  Loader2, 
  Image as ImageIcon,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Layout
} from "lucide-react";
import { motion } from "motion/react";
import { useAuthStore } from "../lib/store";

interface Slide {
  id: string;
  title: string;
  description: string;
  image_url: string;
  link_url?: string;
  display_order: number;
}

export default function HomeSettings() {
  const { token } = useAuthStore();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    link_url: "",
    display_order: 0
  });

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const { data } = await axios.get("/api/home-slides");
      setSlides(data);
    } catch (error) {
      console.error("Failed to fetch slides");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this slide?")) return;
    try {
      await axios.delete(`/api/home-slides/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSlides(slides.filter(s => s.id !== id));
    } catch (error) {
      alert("Failed to delete slide");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/home-slides", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAdding(false);
      setFormData({ title: "", description: "", image_url: "", link_url: "", display_order: 0 });
      fetchSlides();
    } catch (error) {
      alert("Failed to add slide");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-10 px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-slate-900 uppercase">
            Home <span className="text-blue-600">Slider</span>
          </h1>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mt-1">
            Manage landing page visual assets.
          </p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 active:scale-95 border-b-4 border-slate-700"
        >
          <Plus className="w-5 h-5" />
          Add Slide
        </button>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-4 border-slate-900 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <Layout className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black italic uppercase tracking-tighter">Provision New Slide</h2>
          </div>

          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Title</label>
              <input 
                required
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                placeholder="Ex: Welcome to OKGS"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Link URL (Optional)</label>
              <input 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                placeholder="Ex: /quizzes"
                value={formData.link_url}
                onChange={e => setFormData({...formData, link_url: e.target.value})}
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</label>
              <textarea 
                required
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all resize-none h-24"
                placeholder="Brief slide description..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Image URL</label>
              <input 
                required
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                placeholder="Ex: https://images.unsplash.com/..."
                value={formData.image_url}
                onChange={e => setFormData({...formData, image_url: e.target.value})}
              />
            </div>
            <div className="flex gap-4 md:col-span-2 pt-4">
              <button 
                type="submit"
                className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all border-b-4 border-blue-800"
              >
                Deploy Slide
              </button>
              <button 
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
              >
                Abort
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest animate-pulse">Syncing Visual Nodes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {slides.length === 0 ? (
            <div className="py-32 flex flex-col items-center justify-center bg-white border border-dashed border-slate-200 rounded-[3rem]">
              <ImageIcon className="w-16 h-16 text-slate-200 mb-6" />
              <p className="text-slate-400 font-black uppercase tracking-widest">Zero visual nodes detected.</p>
            </div>
          ) : (
            slides.map((slide, i) => (
              <motion.div 
                key={slide.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group flex flex-col md:flex-row gap-6 p-6 bg-white border border-slate-100 rounded-[2.5rem] hover:shadow-2xl hover:shadow-slate-100 transition-all"
              >
                <div className="w-full md:w-64 h-40 rounded-[2rem] overflow-hidden bg-slate-100 shrink-0 border-4 border-white shadow-inner">
                  <img src={slide.image_url} alt={slide.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-black">
                        #{i + 1}
                      </span>
                      <h3 className="text-xl font-black italic uppercase tracking-tighter">{slide.title}</h3>
                    </div>
                    <button 
                      onClick={() => handleDelete(slide.id)}
                      className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-slate-500 text-sm font-medium line-clamp-2 italic">{slide.description}</p>
                  <div className="flex items-center gap-4 pt-2">
                    {slide.link_url && (
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                        <ExternalLink className="w-3 h-3" /> {slide.link_url}
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 text-slate-400 hover:text-slate-900 transition-all"><ChevronUp className="w-4 h-4" /></button>
                      <button className="p-1.5 text-slate-400 hover:text-slate-900 transition-all"><ChevronDown className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
