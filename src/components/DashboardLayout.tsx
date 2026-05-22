import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  Bell,
  Menu,
  X,
  User,
  GraduationCap,
  ShieldCheck,
  Search,
  Command,
  Trophy,
  CheckCircle2,
  Award
} from "lucide-react";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import ThemeToggle from "./ThemeToggle";

interface NavItem {
  label: string;
  href: string;
  icon: any;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["student", "teacher", "admin", "super_admin"] },
  { label: "Quizzes", href: "/exams", icon: FileText, roles: ["student", "teacher", "admin", "super_admin"] },
  { label: "Results", href: "/results", icon: CheckCircle2, roles: ["teacher", "admin", "super_admin"] },
  { label: "Generate Reports", href: "/report-management", icon: Award, roles: ["teacher", "admin", "super_admin"] },
  { label: "Report Cards", href: "/reports", icon: BookOpen, roles: ["student", "teacher", "admin", "super_admin"] },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy, roles: ["student", "teacher", "admin", "super_admin"] },
  { label: "Users", href: "/users", icon: ShieldCheck, roles: ["teacher", "admin", "super_admin"] },
  { label: "Academics", href: "/academics", icon: LayoutDashboard, roles: ["admin", "super_admin"] },
  { label: "Subjects", href: "/subjects", icon: BookOpen, roles: ["teacher", "admin", "super_admin"] },
  { label: "Home Slides", href: "/home-settings", icon: LayoutDashboard, roles: ["admin", "super_admin"] },
  { label: "Site Config", href: "/site-config", icon: Settings, roles: ["admin", "super_admin"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["student", "teacher", "admin", "super_admin"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!user) return null;

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans relative">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMobileMenu}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[45] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Desktop & Mobile */}
      <motion.aside 
        initial={false}
        animate={{ 
          x: (isMobileMenuOpen || (isSidebarOpen && window.innerWidth >= 1024)) ? 0 : -280,
          width: 280
        }}
        className={cn(
          "bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 left-0 z-[50] shadow-xl lg:shadow-none transition-all duration-300 ease-in-out lg:relative",
          !isSidebarOpen && "lg:hidden"
        )}
      >
        <div className="p-8 flex items-center justify-between">
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-md border border-slate-100 p-1.5 overflow-hidden">
              <img 
                src="https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png" 
                alt="OKGS Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">OKGS <span className="text-blue-600">Portal</span></h1>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mt-1">School Portal</p>
            </div>
          </Link>
          <button 
            onClick={closeMobileMenu}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 scrollbar-hide overflow-y-auto">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.href || (item.href === "/dashboard" && location.pathname.startsWith("/dashboard"));
            return (
              <Link
                key={item.label}
                to={item.href}
                onClick={closeMobileMenu}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative",
                  isActive 
                    ? "bg-blue-50 text-blue-600 border border-blue-100" 
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <item.icon className={cn("w-5 h-5 shrink-0 transition-all group-hover:scale-105", isActive && "text-blue-600")} />
                <span className={cn("font-semibold text-sm", isActive ? "text-blue-600" : "")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto space-y-4">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all font-semibold text-sm"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative w-full">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-4 md:px-8 shrink-0 relative z-40 shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            {/* Desktop Toggle */}
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="hidden lg:block p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-blue-600 transition-all active:scale-95"
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Mobile Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-blue-600 transition-all active:scale-95"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative max-w-xs w-full hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-1.5 text-sm font-medium outline-none focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 font-sans relative">
            <button className="relative text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
            </button>
            
            <div className="relative group">
              <button className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-200 group">
                <div className="text-right hidden md:block leading-tight">
                  <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
                  <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">{user.role.replace('_', ' ')}</p>
                </div>
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-xs font-bold text-blue-600 overflow-hidden group-hover:border-blue-400 transition-all">
                  {user.avatar ? (
                    <img src={user.avatar} className="w-full h-full object-cover" alt="" />
                  ) : (
                    user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : "U"
                  )}
                </div>
              </button>

              {/* Profile Dropdown */}
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60] transform scale-95 group-hover:scale-100">
                <Link to="/settings" className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <User className="w-4 h-4" /> Profile Settings
                </Link>
                <div className="h-px bg-slate-100 my-1" />
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
