"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { useOrganization } from '@/context/organization-context';
import { 
  ShieldAlert, 
  X, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  ShieldCheck,
  LockKeyhole
} from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { 
    signInWithEmail, 
    authError, 
    clearAuthError 
  } = useAuth();
  const { orgData } = useOrganization();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateEmail = (emailStr: string): boolean => {
    const trimmed = emailStr.trim().toLowerCase();
    if (trimmed.endsWith('@gmail.com') && trimmed !== 'cyberbuds.team@gmail.com' && trimmed !== 'ykgupta042@gmail.com') {
      setLocalError("Access Blocked: Standard @gmail.com domains are restricted. Please log in using your corporate email address.");
      return false;
    }
    setLocalError(null);
    return true;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (val) validateEmail(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setLocalError(null);

    if (!validateEmail(email)) return;

    if (password.length < 6) {
      setLocalError("Security Enforcer: Password must be at least 6 characters in length.");
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      console.warn("Auth form submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const primaryColor = orgData.branding.primaryColor || '#2563eb';
  const customLogo = orgData.branding.logoUrl;
  const loginBanner = orgData.branding.loginBannerUrl;

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-200">
      <div className={`w-full ${loginBanner ? 'max-w-4xl grid md:grid-cols-2' : 'max-w-md'} overflow-hidden rounded-3xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl transition-all`}>
        
        {/* Dynamic Left Wing split banner */}
        {loginBanner && (
          <div 
            className="hidden md:flex flex-col justify-between p-10 text-white relative bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url(${loginBanner})` }}
          >
            <div className="flex items-center space-x-2.5">
              {customLogo ? (
                <img src={customLogo} alt="Logo" className="h-9 w-9 object-contain rounded-lg bg-white/10 p-1" />
              ) : (
                <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/10 font-bold text-white">
                  &lt;/&gt;
                </div>
              )}
              <span className="font-bold text-base tracking-tight">{orgData.companyName || "Cyberbuds"}</span>
            </div>
            
            <div className="space-y-4">
              <span className="bg-white/10 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                Active Organization Workspace
              </span>
              <h1 className="text-3xl font-black tracking-tight leading-tight text-white">
                {orgData.tagline || "Empowering growth with modern workplace workflows."}
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
                Access your personalized learning roadmap, review credential achievements, collaborate with team channels, and log corporate updates.
              </p>
            </div>

            <div className="text-[10px] text-slate-400 font-mono">
              © {new Date().getFullYear()} {orgData.legalName || orgData.companyName || "Cyberbuds Private Limited"}.
            </div>
          </div>
        )}

        <div className="p-8 md:p-10 space-y-6 flex flex-col justify-center">
          {/* Workspace Brand Header */}
          <div className="text-center">
            {customLogo ? (
              <img src={customLogo} alt="Logo" className="mx-auto h-12 w-12 object-contain" />
            ) : (
              <div 
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-white font-extrabold text-2xl shadow-md"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${orgData.branding.secondaryColor || '#1e293b'})` }}
              >
                {orgData.companyName ? orgData.companyName.charAt(0) : 'C'}
              </div>
            )}
            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              {orgData.companyName || "Cyberbuds"} Workspace
            </h2>
            <p className="mt-2 text-xs text-slate-500 max-w-xs mx-auto dark:text-slate-400 leading-normal">
              Secure employee operating portal for candidate onboarding, compliance training, task tracking, and team communication.
            </p>
          </div>

        {/* Demo Credentials Info Box */}
        <div className="rounded-xl border border-blue-150 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
          <div className="flex items-start space-x-2.5">
            <LockKeyhole className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-blue-800 dark:text-blue-350 uppercase tracking-wide">
                Admin Testing Access
              </p>
              <p className="text-[10.5px] text-blue-700 dark:text-blue-400 font-mono leading-tight">
                Username: <span className="font-bold select-all bg-white/60 dark:bg-slate-900/40 px-1 rounded">pingus@cyberbuds.in</span>
                <br />
                Password: <span className="font-bold select-all bg-white/60 dark:bg-slate-900/40 px-1 rounded">Cyber@2025</span>
              </p>
            </div>
          </div>
        </div>

        {/* Error Displays */}
        {(authError || localError) && (
          <div className="relative rounded-xl bg-red-50/50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/40 p-4 animate-fade-in animate-duration-150">
            <button 
              onClick={() => {
                clearAuthError();
                setLocalError(null);
              }}
              className="absolute top-2.5 right-2.5 p-1 rounded-md text-red-400 hover:text-red-600 dark:text-red-500 dark:hover:text-red-350 transition"
              title="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start space-x-3">
              <ShieldAlert className="h-5 w-5 text-red-500 dark:text-red-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-red-800 dark:text-red-350 uppercase tracking-widest">
                  Access Refused
                </p>
                <p className="text-[11px] text-red-700 dark:text-red-400 leading-relaxed font-medium font-sans">
                  {localError || authError}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Corporate Email / Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Corporate Email */}
          <div>
            <label className="block text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Corporate Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={handleEmailChange}
                placeholder="e.g. rohan@cyberbuds.in"
                className="w-full rounded-xl border border-slate-205 bg-white pl-10 pr-3 py-2.5 text-xs text-slate-850 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:placeholder-slate-600"
              />
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Workspace Password
              </label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-slate-205 bg-white pl-10 pr-10 py-2.5 text-xs text-slate-850 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:placeholder-slate-600"
              />
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-450 hover:text-slate-655 dark:text-slate-500 dark:hover:text-slate-350 transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit Authorization */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center space-x-1.5 rounded-xl py-3 text-xs font-bold text-white hover:opacity-95 transition duration-150 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed group animate-fade-in"
            style={{ backgroundColor: primaryColor }}
          >
            <span>{submitting ? "Verifying Keys..." : "Authorize Session"}</span>
            {!submitting && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />}
          </button>
        </form>

        <div className="text-center border-t border-slate-100 pt-5 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-medium flex items-center justify-center space-x-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 inline-block" />
            <span>AES-256 data envelope encryption active.</span>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};
