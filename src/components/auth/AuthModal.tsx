import React, { useState } from 'react';
import { UserRole, PatientRecord } from '../../types';
import { loginWithEmail, loginOrRegisterPatient } from '../../services/auth';
import { fetchAllPatientsFromDB } from '../../services/database';
import { 
  User, 
  Stethoscope, 
  ShieldCheck, 
  Sparkles, 
  Key, 
  ArrowRight, 
  X, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Hospital
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (role: UserRole, patient?: PatientRecord) => void;
  defaultTab?: 'patient' | 'doctor' | 'admin';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  defaultTab = 'patient',
}) => {
  const [activeTab, setActiveTab] = useState<'patient' | 'doctor' | 'admin'>(defaultTab);
  
  // Patient tab states
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientCode, setPatientCode] = useState('');
  const [isExistingCode, setIsExistingCode] = useState(false);
  
  // Doctor/Admin credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const { patient } = await loginOrRegisterPatient(
        patientName || 'Ravi Kumar',
        patientPhone || '+91 98451 23456',
        'en',
        isExistingCode ? patientCode : undefined
      );
      onLoginSuccess('patient', patient);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to authenticate patient');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPatientQuickPick = async (name: string, code: string, phone: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { patient } = await loginOrRegisterPatient(name, phone, 'en', code);
      onLoginSuccess('patient', patient);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await loginWithEmail(email || 'dr.sharma@hospital.org', 'doctor');
      onLoginSuccess('doctor');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Doctor login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await loginWithEmail(email || 'admin@hospital.org', 'admin');
      onLoginSuccess('admin');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Admin login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="auth-modal-card"
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-teal-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Hospital className="w-4 h-4" />
            <span>ClinIQ Secure Hospital Access</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            Role-Based Authentication & Session Access
          </h2>
          <p className="text-xs text-teal-100/90 mt-1">
            Backed by Supabase PostgreSQL, Row-Level Security, and Audit Logging.
          </p>

          {/* Tab Selector */}
          <div className="flex bg-teal-950/40 p-1 rounded-xl mt-5 border border-teal-600/30">
            <button
              onClick={() => { setActiveTab('patient'); setErrorMsg(''); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'patient'
                  ? 'bg-white text-teal-950 shadow-sm'
                  : 'text-teal-100 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Patient</span>
            </button>
            <button
              onClick={() => { setActiveTab('doctor'); setErrorMsg(''); setEmail('dr.sharma@hospital.org'); setPassword('demo123'); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'doctor'
                  ? 'bg-white text-teal-950 shadow-sm'
                  : 'text-teal-100 hover:text-white hover:bg-white/5'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Doctor</span>
            </button>
            <button
              onClick={() => { setActiveTab('admin'); setErrorMsg(''); setEmail('admin@hospital.org'); setPassword('demo123'); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'admin'
                  ? 'bg-white text-teal-950 shadow-sm'
                  : 'text-teal-100 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB: PATIENT */}
          {activeTab === 'patient' && (
            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold">Zero-Friction Patient Intake:</span> No Aadhaar card required. You can choose a quick demo profile or create a personal intake code.
                </div>
              </div>

              {/* Quick Synthetic Profiles */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">
                  Quick Select Synthetic Demo Patient:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Ravi Kumar', code: 'CLIN-1000', dept: 'Cardiology (Angina)', phone: '+91 98451 23456' },
                    { name: 'Priya Sharma', code: 'CLIN-1047', dept: 'AYUSH Ayurveda', phone: '+91 98452 34567' },
                    { name: 'Arjun Raj', code: 'CLIN-1094', dept: 'Pediatric Pulmonology', phone: '+91 98453 45678' },
                    { name: 'Meena Devi', code: 'CLIN-1141', dept: 'Orthopedics / Joint', phone: '+91 98454 56789' },
                  ].map((demo) => (
                    <button
                      key={demo.code}
                      type="button"
                      onClick={() => handleDemoPatientQuickPick(demo.name, demo.code, demo.phone)}
                      className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/60 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-teal-800">{demo.name}</span>
                        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded group-hover:bg-teal-100 group-hover:text-teal-800">
                          {demo.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{demo.dept}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase">OR Manual Kiosk Entry</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <form onSubmit={handlePatientSubmit} className="space-y-3">
                <div className="flex items-center gap-4 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      checked={!isExistingCode}
                      onChange={() => setIsExistingCode(false)}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="font-semibold text-slate-700">New Registration</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      checked={isExistingCode}
                      onChange={() => setIsExistingCode(true)}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="font-semibold text-slate-700">Resume with Patient Code</span>
                  </label>
                </div>

                {!isExistingCode ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Rajesh Nair"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (For token SMS)</label>
                      <input
                        type="tel"
                        placeholder="+91 98450 00000"
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Patient Intake Code</label>
                    <input
                      type="text"
                      placeholder="e.g. CLIN-1000"
                      value={patientCode}
                      onChange={(e) => setPatientCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {loading ? 'Authenticating...' : isExistingCode ? 'Resume Clinical Session' : 'Generate Patient Code & Enter'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB: DOCTOR */}
          {activeTab === 'doctor' && (
            <form onSubmit={handleDoctorSubmit} className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 flex items-start gap-2.5">
                <Stethoscope className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold">Physician OPD Terminal:</span> Access the live patient review queue, confirm AI-generated clinical drafts, review red flags, and complete consultations.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Doctor Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dr.sharma@hospital.org"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-[11px] text-amber-800 flex items-center justify-between">
                <span>Demo Physician: <strong>dr.sharma@hospital.org</strong></span>
                <button
                  type="button"
                  onClick={() => { setEmail('dr.sharma@hospital.org'); setPassword('demo123'); }}
                  className="px-2 py-0.5 bg-amber-200/80 hover:bg-amber-300 font-bold rounded text-[10px] text-amber-900"
                >
                  Auto-Fill
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Authenticating...' : 'Sign In to Doctor Terminal'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* TAB: ADMIN */}
          {activeTab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold">Administrative & Ops Dashboard:</span> Monitor hospital intake statistics, language diversity, department load, and Supabase audit logs.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hospital.org"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="bg-indigo-50 border border-indigo-200 p-2.5 rounded-xl text-[11px] text-indigo-800 flex items-center justify-between">
                <span>Demo Admin: <strong>admin@hospital.org</strong></span>
                <button
                  type="button"
                  onClick={() => { setEmail('admin@hospital.org'); setPassword('demo123'); }}
                  className="px-2 py-0.5 bg-indigo-200/80 hover:bg-indigo-300 font-bold rounded text-[10px] text-indigo-900"
                >
                  Auto-Fill
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Authenticating...' : 'Sign In as Hospital Administrator'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
