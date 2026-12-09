import React, { useState, useEffect } from 'react';
import { UserRole, LanguageCode } from '../../types';
import { SUPPORTED_LANGUAGES } from '../../data/languages';
import { 
  Building2, 
  Stethoscope, 
  ShieldCheck, 
  Globe, 
  PhoneCall, 
  Home, 
  Layers,
  Sparkles,
  AlertTriangle,
  Database,
  User,
  LogOut,
  Eye
} from 'lucide-react';
import { AuthSession } from '../../types';

interface NavbarProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  urgentAlertCount?: number;
  activeSession?: AuthSession | null;
  onOpenAuth?: () => void;
  onOpenSupabaseStatus?: () => void;
  onOpenAccessibility?: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onSelectRole,
  currentLanguage,
  onSelectLanguage,
  urgentAlertCount = 0,
  activeSession,
  onOpenAuth,
  onOpenSupabaseStatus,
  onOpenAccessibility,
  onLogout,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [isLangOpen, setIsLangOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top hospital emergency & time banner */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-teal-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            OPD Smart Kiosk #1 &bull; Indian Hospital & AYUSH Integrated
          </span>
          <span className="hidden md:inline-block text-slate-500">|</span>
          <span className="hidden md:inline-block text-slate-400 font-mono">
            IST {timeStr}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {urgentAlertCount > 0 && (
            <button
              onClick={() => onSelectRole('doctor')}
              className="flex items-center gap-1 text-red-400 font-semibold bg-red-950/80 px-2 py-0.5 rounded border border-red-800 hover:bg-red-900 transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
              <span>{urgentAlertCount} Urgent Triage Alert{urgentAlertCount > 1 ? 's' : ''}</span>
            </button>
          )}
          <div className="flex items-center gap-1 text-amber-300 font-medium">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Emergency / Triage: 108 / 112</span>
          </div>
        </div>
      </div>

      {/* Main navigation row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand logo */}
        <button 
          id="btn-nav-home"
          onClick={() => onSelectRole('landing')}
          className="flex items-center gap-3 text-left group focus:outline-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-xl shadow-md group-hover:bg-teal-700 transition-all">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-slate-900 tracking-tight font-display">
                ClinIQ
              </span>
              <span className="px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase bg-teal-50 text-teal-700 border border-teal-200 rounded-full">
                AI Intake
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Clinical History & Patient Intake Platform
            </p>
          </div>
        </button>

        {/* Role tabs */}
        <nav className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-sm font-medium">
          <button
            id="btn-tab-landing"
            onClick={() => onSelectRole('landing')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              currentRole === 'landing'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="hidden md:inline">Home</span>
          </button>

          <button
            id="btn-tab-patient"
            onClick={() => onSelectRole('patient')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              currentRole === 'patient'
                ? 'bg-teal-600 text-white shadow-xs font-semibold'
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Patient Intake</span>
          </button>

          <button
            id="btn-tab-doctor"
            onClick={() => onSelectRole('doctor')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all relative ${
              currentRole === 'doctor'
                ? 'bg-blue-600 text-white shadow-xs font-semibold'
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>Doctor</span>
            {urgentAlertCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1 right-1 animate-ping" />
            )}
          </button>

          <button
            id="btn-tab-admin"
            onClick={() => onSelectRole('admin')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              currentRole === 'admin'
                ? 'bg-purple-700 text-white shadow-xs font-semibold'
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </nav>

        {/* Right actions: Supabase status, Language selector, Auth */}
        <div className="flex items-center gap-2">
          {onOpenSupabaseStatus && (
            <button
              onClick={onOpenSupabaseStatus}
              title="View Supabase PostgreSQL Schema & Connection"
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-teal-600" />
              <span>Supabase</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </button>
          )}

          {/* Accessibility toggle button */}
          {onOpenAccessibility && (
            <button
              id="btn-navbar-accessibility"
              type="button"
              onClick={onOpenAccessibility}
              title="Accessibility & Contrast Settings"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">A11y</span>
            </button>
          )}

          {/* Language selector dropdown */}
          <div className="relative">
            <button
              id="btn-lang-selector"
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 transition-colors"
            >
              <Globe className="w-4 h-4 text-teal-600" />
              <span className="font-semibold">{currentLangObj.nativeName}</span>
              <span className="text-slate-400 font-mono">({currentLangObj.name})</span>
            </button>

            {isLangOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Select Kiosk Language
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onSelectLanguage(lang.code);
                        setIsLangOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs hover:bg-teal-50 transition-colors ${
                        lang.code === currentLanguage ? 'bg-teal-50/70 font-bold text-teal-900' : 'text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px]">
                          {lang.flagOrIcon}
                        </span>
                        <span>{lang.nativeName}</span>
                      </div>
                      <span className="text-slate-400 text-[11px]">{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Auth button */}
          {activeSession ? (
            <div className="flex items-center gap-1.5 pl-1">
              <span className="hidden sm:inline-block text-xs font-bold text-slate-700 bg-teal-50 border border-teal-200 px-2 py-1 rounded-lg">
                {activeSession.user.name.split(' ')[0]} ({activeSession.user.role})
              </span>
              <button
                onClick={onLogout}
                title="Log Out"
                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};
