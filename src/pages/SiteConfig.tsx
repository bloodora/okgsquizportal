import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Save, 
  Loader2, 
  Globe, 
  MapPin, 
  Phone, 
  Mail, 
  Youtube, 
  Image as ImageIcon,
  MessageSquare
} from "lucide-react";
import { motion } from "motion/react";
import { useAuthStore } from "../lib/store";

export default function SiteConfig() {
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    school_name: "",
    school_logo: "",
    school_video: "",
    school_map: "",
    school_phone: "",
    school_email: "",
    footer_text: ""
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await axios.get("/api/settings");
      setSettings(prev => ({ ...prev, ...data }));
    } catch (error) {
      console.error("Failed to fetch settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.patch("/api/settings", settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Settings updated successfully");
    } catch (error) {
      alert("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest animate-pulse">Syncing Site Configuration...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-10 px-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-slate-900 uppercase">
            Site <span className="text-blue-600">Configuration</span>
          </h1>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mt-1">
            Global parameters for the school portal.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
          <div className="md:col-span-2 flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black italic uppercase tracking-tighter">Identity & Brand</h2>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Name</label>
            <input 
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
              value={settings.school_name}
              onChange={e => setSettings({...settings, school_name: e.target.value})}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Logo URL</label>
            <div className="relative">
              <input 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                value={settings.school_logo}
                onChange={e => setSettings({...settings, school_logo: e.target.value})}
              />
              <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
          <div className="md:col-span-2 flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <Youtube className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black italic uppercase tracking-tighter">Media & Map</h2>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Video Embed URL (YouTube/FB)</label>
            <input 
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all font-mono"
              placeholder="https://www.youtube.com/embed/..."
              value={settings.school_video}
              onChange={e => setSettings({...settings, school_video: e.target.value})}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Map Iframe Code (Google Maps Embed)</label>
            <textarea 
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-xs font-mono focus:border-blue-500/50 outline-none transition-all h-32"
              placeholder='<iframe src="..." ...></iframe>'
              value={settings.school_map}
              onChange={e => setSettings({...settings, school_map: e.target.value})}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
          <div className="md:col-span-2 flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
              <Phone className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black italic uppercase tracking-tighter">Contact Info</h2>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contact Number</label>
            <div className="relative">
              <input 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                value={settings.school_phone}
                onChange={e => setSettings({...settings, school_phone: e.target.value})}
              />
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</label>
            <div className="relative">
              <input 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                value={settings.school_email}
                onChange={e => setSettings({...settings, school_email: e.target.value})}
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            </div>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Footer Text</label>
            <div className="relative">
              <textarea 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all h-24"
                value={settings.footer_text}
                onChange={e => setSettings({...settings, footer_text: e.target.value})}
              />
              <MessageSquare className="absolute left-4 top-6 w-5 h-5 text-slate-400" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6">
          <button 
            type="submit"
            disabled={saving}
            className="px-12 py-5 bg-slate-900 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 active:scale-95 border-b-4 border-slate-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Commit Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
