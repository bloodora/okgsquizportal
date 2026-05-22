import { useState } from "react";
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight, Loader2, KeyRound, User, Lock, GraduationCap } from "lucide-react";
import { useAuthStore } from "../lib/store";
import axios from "axios";
import { cn } from "../lib/utils";

export default function Login() {
  const { user, token, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [tempAuth, setTempAuth] = useState<{user: any, token: string} | null>(null);

  const [step, setStep] = useState<'login' | 'forgot' | 'otp' | 'reset'>('login');
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [success, setSuccess] = useState("");

  const validatePassword = (password: string) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasNonalphas = /\W/.test(password);
    
    if (password.length < minLength) return "Password must be at least 8 characters long.";
    if (!hasUpperCase) return "Add at least one uppercase letter.";
    if (!hasLowerCase) return "Add at least one lowercase letter.";
    if (!hasNumbers) return "Add at least one number.";
    if (!hasNonalphas) return "Add at least one special character (symbol).";
    
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post("/api/auth/login", { email, password });
      if (data.user.force_password_change) {
        setTempAuth(data);
        setShowPasswordChange(true);
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setAuth(data.user, data.token);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("/api/auth/forgot-password", { email });
      setStep('otp');
      setSuccess("OTP sent to your email.");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post("/api/auth/verify-otp", { email, otp });
      setResetToken(data.token);
      setStep('reset');
      setSuccess("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      await axios.post("/api/auth/reset-password", { 
        email, 
        otp, 
        newPassword, 
        resetToken 
      });
      setStep('login');
      setSuccess("Password reset successfully. Please login.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      await axios.post("/api/auth/change-password", { 
        currentPassword: password,
        newPassword 
      }, {
        headers: { Authorization: `Bearer ${tempAuth?.token}` }
      });
      
      if (tempAuth) {
        setAuth({ ...tempAuth.user, force_password_change: false }, tempAuth.token);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to change password. Use a mix of characters.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-slate-50 relative overflow-hidden">
      {/* Decorative Blurs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-[100px] opacity-50" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] opacity-50" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-lg shadow-slate-200 mb-4 p-3 border border-slate-100 overflow-hidden">
            <img 
              src="https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png" 
              alt="OKGS Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">OKGS <span className="text-blue-600">Portal</span></h1>
          <p className="text-slate-500 font-medium mt-2">Sign in to your school portal</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-xl">
          <AnimatePresence mode="wait">
            {step === 'login' && !showPasswordChange && (
              <motion.form 
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleSubmit} 
                className="space-y-6"
              >
                {(error || success) && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                      "p-3 border text-xs font-semibold text-center rounded-xl",
                      error ? "bg-red-50 border-red-100 text-red-600" : "bg-emerald-50 border-emerald-100 text-emerald-600"
                    )}
                  >
                    {error || success}
                  </motion.div>
                )}
                
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Email Address</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all text-slate-900 placeholder:text-slate-400"
                      placeholder="teacher@school.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between ml-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
                    <button 
                      type="button" 
                      onClick={() => { setStep('forgot'); setError(""); setSuccess(""); }}
                      className="text-[10px] font-black uppercase text-blue-600 hover:underline tracking-tighter"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all text-slate-900 placeholder:text-slate-400"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50 shadow-md shadow-blue-100 active:scale-[0.98]"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>Sign In <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </motion.form>
            )}

            {step === 'forgot' && (
              <motion.form 
                key="forgot"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleForgotPassword}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Forgot Password</h3>
                  <p className="text-xs text-slate-500 font-medium">Enter your email to receive a 6-digit OTP.</p>
                </div>
                {error && <div className="p-3 bg-red-50 border-red-100 text-red-600 text-xs font-semibold text-center rounded-xl">{error}</div>}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Email Address</label>
                  <input 
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep('login')} className="flex-1 py-3 text-xs font-bold text-slate-500 border border-slate-200 rounded-xl">Back</button>
                  <button type="submit" disabled={loading} className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-100">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send OTP"}
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'otp' && (
              <motion.form 
                key="otp"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleVerifyOtp}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Verify OTP</h3>
                  <p className="text-xs text-slate-500 font-medium">Enter the code sent to <span className="font-bold text-slate-900">{email}</span></p>
                </div>
                {error && <div className="p-3 bg-red-50 border-red-100 text-red-600 text-xs font-semibold text-center rounded-xl">{error}</div>}
                {success && <div className="p-3 bg-emerald-50 border-emerald-100 text-emerald-600 text-xs font-semibold text-center rounded-xl">{success}</div>}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">6-Digit Code</label>
                  <input 
                    type="text" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-2xl font-black text-center tracking-[0.5em] outline-none focus:border-blue-500 transition-all"
                  />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Code"}
                </button>
              </motion.form>
            )}

            {step === 'reset' && (
              <motion.form 
                key="reset"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleResetPassword}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Reset Password</h3>
                  <p className="text-xs text-slate-500 font-medium">Create a new strong password.</p>
                </div>
                {error && <div className="p-3 bg-red-50 border-red-100 text-red-600 text-xs font-semibold text-center rounded-xl">{error}</div>}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">New Password</label>
                    <input 
                      type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Confirm New Password</label>
                    <input 
                      type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
                </button>
              </motion.form>
            )}

            {showPasswordChange && step === 'login' && (
              <motion.form 
                key="password-change"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handlePasswordChange} 
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-4">
                  <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center mx-auto text-amber-600">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">New Password Required</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Please set a new password for your account.
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold text-center rounded-xl">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">New Password</label>
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-amber-500 transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-amber-500 transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-amber-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-amber-700 transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Change Password"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        
        <div className="mt-8 flex flex-col items-center gap-4">
          <Link 
            to="/" 
            className="text-[10px] font-black uppercase text-slate-400 hover:text-blue-600 tracking-widest transition-colors flex items-center gap-1.5"
          >
            <ArrowRight className="w-3 h-3 rotate-180" /> Back to Homepage
          </Link>
          <p className="text-[11px] text-slate-400 font-semibold text-center uppercase tracking-[0.2em]">
            OKGS School Portal • Secure Access
          </p>
        </div>
      </motion.div>
    </div>
  );
}
