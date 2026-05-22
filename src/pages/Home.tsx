import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { 
  GraduationCap, 
  ArrowRight, 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Trophy, 
  Zap, 
  ShieldCheck, 
  Sparkles,
  MousePointer2,
  Phone,
  Mail,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Youtube,
  Facebook
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";

const FeatureCard = ({ icon: Icon, title, desc, delay }: { icon: any, title: string, desc: string, delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="p-8 rounded-[2rem] bg-white border border-slate-100 shadow-xl shadow-slate-100/50 group hover:border-blue-200 transition-all text-left"
  >
    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
      <Icon className="w-7 h-7" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed font-medium">{desc}</p>
  </motion.div>
);

const StatBadge = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) => (
  <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm">
    <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
      <Icon className="w-4 h-4 text-white" />
    </div>
    <div className="leading-none text-left">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

interface Slide {
  id: string;
  title: string;
  description: string;
  image_url: string;
  link_url?: string;
}

export default function Home() {
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (token && user) {
      navigate("/dashboard", { replace: true });
    }
    fetchSlides();
  }, [token, user, navigate]);

  const fetchSlides = async () => {
    try {
      const { data } = await axios.get("/api/home-slides");
      setSlides(data);
    } catch (error) {
      console.error("Failed to fetch slides");
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % (slides.length || 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + (slides.length || 1)) % (slides.length || 1));
  };

  useEffect(() => {
    if (slides.length > 1) {
      const timer = setInterval(nextSlide, 5000);
      return () => clearInterval(timer);
    }
  }, [slides.length]);

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 flex flex-col selection:bg-blue-100 selection:text-blue-600 overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-50/50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-emerald-50/50 rounded-full blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/20">
        <div className="flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200 group-hover:rotate-6 transition-transform overflow-hidden p-1 border border-slate-100">
              <img 
                src="https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png" 
                alt="OKGS Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="leading-none">
              <span className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase">
                OKGS <span className="text-blue-600 font-black italic underline decoration-blue-200 decoration-4">Quiz Portal</span>
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:gap-4">
            {token && user ? (
              <Link to="/dashboard" className="px-6 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold border border-blue-100 hover:bg-blue-100 transition-all flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block text-slate-500 hover:text-slate-900 font-bold text-sm px-4">
                  Sign In
                </Link>
                <Link to="/login" className="px-6 md:px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 hover:shadow-blue-200 transition-all active:scale-95">
                  Launch Portal
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Top Banner Slider */}
      {slides.length > 0 && (
        <section className="relative h-[400px] md:h-[600px] w-full overflow-hidden bg-slate-100">
          <AnimatePresence mode="wait">
            <motion.div
              key={slides[currentSlide].id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="absolute inset-0">
                <img 
                  src={slides[currentSlide].image_url} 
                  alt={slides[currentSlide].title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent" />
              </div>
              <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 text-white">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="max-w-2xl"
                >
                  <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tighter mb-4 italic leading-none">
                    {slides[currentSlide].title}
                  </h2>
                  <p className="text-lg md:text-xl text-slate-200 font-medium mb-8 max-w-lg">
                    {slides[currentSlide].description}
                  </p>
                  {slides[currentSlide].link_url && (
                    <Link 
                      to={slides[currentSlide].link_url} 
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all"
                    >
                      Learn More <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>

          {slides.length > 1 && (
            <>
              <button 
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-white/20 transition-all z-20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-white/20 transition-all z-20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </section>
      )}

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0, 0.71, 0.2, 1.01] }}
          className="max-w-4xl w-full"
        >
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full mb-8 border border-blue-100">
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">OKGS (Omar Kinder Garten School) • v1.2</span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black text-slate-900 mb-8 leading-[0.95] tracking-tight uppercase">
            Future Ready <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 italic underline decoration-blue-200">Education</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-500 mb-12 font-medium leading-relaxed max-w-2xl mx-auto italic">
            OKGS Quiz Portal is a dedicated platform for Omar Kinder Garten School, providing a modern, interactive, and structured learning environment.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4 sm:px-0 mb-20">
            <Link to="/login" className="group w-full sm:w-auto px-10 py-5 bg-slate-900 text-white rounded-2xl flex items-center justify-center gap-3 font-black text-sm uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 active:scale-95 border-b-4 border-slate-700">
              Launch Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <div className="flex items-center gap-4">
              <StatBadge icon={Users} label="Faculty Nodes" value="50+" color="bg-blue-600" />
              <StatBadge icon={BookOpen} label="Curriculum" value="Primary/KG" color="bg-emerald-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <FeatureCard 
              icon={Zap} 
              title="Transport Service" 
              desc="Reliable and secure bus services ensuring student safety across the region." 
              delay={0.1}
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title="Student Safety" 
              desc="Comprehensive security nodes and friendly environment for modern learning." 
              delay={0.2}
            />
            <FeatureCard 
              icon={Trophy} 
              title="Custom Nutrition" 
              desc="Balanced food programs tailored for student health and peak academic performance." 
              delay={0.3}
            />
          </div>
        </motion.div>
      </main>

      {/* Video & Media Section */}
      <section className="relative z-10 py-24 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter leading-none text-slate-900">
              Experience <br/><span className="text-blue-600">Our Pride</span>
            </h2>
            <p className="text-slate-500 font-medium text-lg leading-relaxed italic">
              Watch our school highlights and student activities. See how we nurture the next generation of leaders.
            </p>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-red-600 font-black uppercase text-xs tracking-widest">
                <Youtube className="w-5 h-5" /> Youtube
              </div>
              <div className="flex items-center gap-2 text-blue-600 font-black uppercase text-xs tracking-widest">
                <Facebook className="w-5 h-5" /> Facebook
              </div>
            </div>
          </div>
          <div className="aspect-video bg-white rounded-[3rem] shadow-2xl shadow-slate-200 overflow-hidden relative border-8 border-white group">
             {/* Placeholder for YouTube/FB Video Embed */}
             <iframe
  width="560"
  height="315"
  className="w-full h-full"
  src="https://www.youtube.com/embed/v4nbvFZmJIQ?si=fKenBIQdd8PUcdRe"
  title="YouTube video player"
  frameBorder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerPolicy="strict-origin-when-cross-origin"
  allowFullScreen
></iframe>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="relative z-10 py-24 px-6 max-w-7xl mx-auto w-full">
        <div className="bg-white rounded-[4rem] border border-slate-100 p-8 md:p-16 shadow-xl shadow-slate-100/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
             <div className="aspect-square bg-slate-50 rounded-[3rem] overflow-hidden border-[12px] border-white shadow-2xl shadow-slate-200 ring-1 ring-slate-100">
               {/* Map Embed - Official School Location */}
               <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3614.086019148163!2d89.16588437515895!3d25.065073477796233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39fcf220f806c9f5%3A0xa9b0e8fcbd0e8b97!2sOmar%20Kindergarten%20School!5e0!3m2!1sen!2sbd!4v1778910894672!5m2!1sen!2sbd" 
                className="w-full h-full hover:grayscale-0 transition-all duration-700" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
             </div>
             <div className="space-y-10">
               <div className="space-y-4">
                  <h3 className="text-3xl font-black uppercase tracking-tighter italic text-slate-900 leading-none">Find Our Campus</h3>
                  <p className="text-slate-500 font-medium font-mono text-xs uppercase tracking-widest">Global Educational node verification</p>
               </div>
               
               <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-slate-900 font-bold text-lg leading-tight uppercase italic mb-1">Our Location</p>
                      <p className="text-slate-500 text-sm font-medium">OMAR KINDER GARTEN SCHOOL (OKGS)<br/>Kalai Highway, Joypurhat, Bangladesh (5930)</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-slate-900 font-bold text-lg leading-tight uppercase italic mb-1">Contact No</p>
                      <p className="text-slate-500 text-sm font-medium">+880 1711 441623<br/>Saturnday-Friday, 8AM - 5PM</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-slate-900 font-bold text-lg leading-tight uppercase italic mb-1">Electronic Mail</p>
                      <p className="text-slate-500 text-sm font-medium">omerkgschool@gmail.com<br/>okgs2003@gmail.com</p>
                    </div>
                  </div>
               </div>
               
               <button className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
                 Get Directions
               </button>
             </div>
          </div>
        </div>
      </section>

      {/* Interactive CTA Section */}
      <section className="relative z-10 py-12 px-6 max-w-7xl mx-auto w-full">
        <div className="bg-blue-600 rounded-[3rem] p-8 md:p-20 text-center text-white overflow-hidden relative shadow-2xl shadow-blue-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none">Ready to start the node syncing?</h2>
            <p className="text-blue-100 font-medium text-lg">Access your academic records, take live exams, and verify your knowledge integrity.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login" className="bg-white text-blue-600 px-10 py-4 rounded-xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                <MousePointer2 className="w-4 h-4" /> Sign In Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Big Titled Legend Footer */}
      <footer className="relative z-10 bg-slate-900 text-white pt-32 pb-12 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-32">
             <h1 className="text-[12vw] font-black uppercase italic tracking-tighter leading-[0.8] opacity-5 select-none pointer-events-none absolute left-0 -top-10">OKGS SCHOOL PORTAL</h1>
             <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20">
               <div className="space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-slate-900/20 overflow-hidden p-2 border border-slate-700">
                      <img 
                        src="https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png" 
                        alt="OKGS Logo" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="leading-none">
                      <h2 className="text-4xl font-black italic uppercase tracking-tight">OKGS</h2>
                      <p className="text-xs font-bold uppercase tracking-[0.4em] text-blue-400 mt-1">Digital Ecosystem</p>
                    </div>
                  </div>
                  <p className="max-w-md text-slate-400 font-medium text-lg italic leading-relaxed">
                    Crafting a digital future for Omar Kinder Garten School. Where technology meets pedagogy to create a seamless learning experience for our students.
                  </p>
                  <div className="flex gap-6">
  <a
    href="https://www.facebook.com/omarkgschool"
    target="_blank"
    rel="noopener noreferrer"
    className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-blue-600/20 hover:border-blue-500 transition-all cursor-pointer group"
  >
    <Facebook className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
  </a>

  <a
    href="https://youtube.com/@omarkindergartenschool"
    target="_blank"
    rel="noopener noreferrer"
    className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-red-600/20 hover:border-red-500 transition-all cursor-pointer group"
  >
    <Youtube className="w-5 h-5 text-slate-400 group-hover:text-red-400 transition-colors" />
  </a>
</div>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
                  <div className="space-y-6">
                    <h4 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500">Navigation</h4>
                    <ul className="space-y-4 text-sm font-bold text-slate-400">
                      <li><Link to="/" className="hover:text-white transition-colors uppercase italic">Home Node</Link></li>
                      <li><Link to="/login" className="hover:text-white transition-colors uppercase italic">Login Portal</Link></li>
                      <li><Link to="/dashboard" className="hover:text-white transition-colors uppercase italic">Dashboard</Link></li>
                    </ul>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500">Contact</h4>
                    <ul className="space-y-4 text-sm font-bold text-slate-400">
                      <li className="uppercase italic">+880 1711 441623</li>
                      <li className="uppercase italic">okgs2003@gmail.com</li>
                      <li className="uppercase italic">Kalai, Joypurhat, BD</li>
                    </ul>
                  </div>
                  <div className="col-span-2 md:col-span-1 space-y-6">
                     <h4 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500">TIN</h4>
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">TIN-000000</p>
                  </div>
               </div>
             </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">&copy; {new Date().getFullYear()} OKGS DIGITAL ECOSYSTEM • ALL RIGHTS RESERVED</p>
            <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-500">
              <a href="#" className="hover:text-blue-500 transition-colors italic group"><span className="group-hover:mr-2 transition-all">01</span> Privacy</a>
              <a href="#" className="hover:text-blue-500 transition-colors italic group"><span className="group-hover:mr-2 transition-all">02</span> Terms</a>
              <a href="#" className="hover:text-blue-500 transition-colors italic group"><span className="group-hover:mr-2 transition-all">03</span> Legal</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
