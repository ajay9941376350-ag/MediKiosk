import React from 'react';
import { UserRole, LanguageCode, PatientRecord } from '../../types';
import { TRANSLATIONS } from '../../data/languages';
import { INITIAL_PATIENTS } from '../../data/mockData';
import { 
  Stethoscope, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Mic, 
  FileText, 
  Languages, 
  Activity, 
  CheckCircle2, 
  Clock, 
  Layers,
  HeartPulse,
  Leaf,
  AlertOctagon,
  ChevronRight
} from 'lucide-react';

interface LandingPageProps {
  onSelectRole: (role: UserRole) => void;
  language: LanguageCode;
  onSelectDemoPatient: (patient: PatientRecord) => void;
  onOpenVoiceTouchDemo?: () => void;
  onOpenAyushDemo?: () => void;
  onOpenRedFlagDemo?: () => void;
  onOpenOcrDemo?: () => void;
  onOpenLanguageSelector?: () => void;
  onOpenAbdmDemo?: () => void;
  onResetDemoData?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectRole,
  language,
  onSelectDemoPatient,
  onOpenVoiceTouchDemo,
  onOpenAyushDemo,
  onOpenRedFlagDemo,
  onOpenOcrDemo,
  onOpenLanguageSelector,
  onOpenAbdmDemo,
  onResetDemoData,
}) => {
  const [resetMessage, setResetMessage] = React.useState(false);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const handleResetClick = () => {
    if (onResetDemoData) {
      onResetDemoData();
      setResetMessage(true);
      setTimeout(() => setResetMessage(false), 3000);
    }
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col justify-between">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 w-full">
        <div className="text-center max-w-4xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
            High-Volume OPD & AYUSH Hospital Intake Platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight mb-4 font-display">
            ClinIQ
            <span className="block text-2xl sm:text-3xl lg:text-4xl font-extrabold text-teal-700 mt-1">
              AI-Powered Clinical History & Patient Intake
            </span>
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-slate-700 tracking-tight mb-4">
            "{t.tagline}"
          </p>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Speak, tap, or upload your previous medical documents. ClinIQ organizes your information into a physician-ready clinical history.
          </p>
        </div>

        {/* 3 Major Actions Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
          {/* Action 1: Start Patient Intake */}
          <div 
            id="card-action-intake"
            className="group relative bg-gradient-to-b from-teal-50/50 to-white p-7 rounded-3xl border-2 border-teal-500/80 shadow-lg hover:shadow-xl hover:border-teal-600 transition-all flex flex-col justify-between"
          >
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-teal-600 text-white text-[11px] font-bold uppercase tracking-wider rounded-full shadow-xs">
              Primary Action
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center mb-5 shadow-md group-hover:scale-105 transition-transform">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 font-display">
                1. Start Patient Intake
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Complete your demographic verification, consent, conversational symptoms intake, and previous document digitization.
              </p>
            </div>
            <button
              id="btn-hero-start-intake"
              onClick={() => onSelectRole('patient')}
              className="w-full py-3.5 px-5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer group-hover:bg-teal-700"
            >
              <span>{t.startIntake}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Action 2: Doctor Login */}
          <div 
            id="card-action-doctor"
            className="group relative bg-gradient-to-b from-blue-50/40 to-white p-7 rounded-3xl border-2 border-blue-400/80 shadow-md hover:shadow-xl hover:border-blue-500 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-5 shadow-md group-hover:scale-105 transition-transform">
                <Stethoscope className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 font-display">
                2. Doctor Login
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Review waiting OPD queue, inspect AI-structured histories, verify digitized lab tests, check red-flag triage, and confirm findings.
              </p>
            </div>
            <button
              id="btn-hero-doctor-login"
              onClick={() => onSelectRole('doctor')}
              className="w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>{t.doctorLogin}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Action 3: Admin Login */}
          <div 
            id="card-action-admin"
            className="group relative bg-gradient-to-b from-purple-50/40 to-white p-7 rounded-3xl border-2 border-purple-400/80 shadow-md hover:shadow-xl hover:border-purple-500 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 rounded-2xl bg-purple-700 text-white flex items-center justify-center mb-5 shadow-md group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 font-display">
                3. Admin Login
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Monitor real-time patient volume, average intake duration, department workload, active staff, and system activity logs.
              </p>
            </div>
            <button
              id="btn-hero-admin-login"
              onClick={() => onSelectRole('admin')}
              className="w-full py-3.5 px-5 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>{t.adminLogin}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Demo Fast-Track Personas (College / Hackathon evaluation helper) */}
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
                  Live Prototype Evaluation Personas
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full">
                  DEMO DATA
                </span>
              </div>
              <h4 className="text-lg font-extrabold text-slate-900 mt-1">
                Explore Pre-Configured Clinical Cases
              </h4>
            </div>
            
            <div className="flex items-center gap-3">
              {resetMessage && (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg animate-in fade-in">
                  ✓ Demo data reset to original defaults!
                </span>
              )}
              {onResetDemoData && (
                <button
                  type="button"
                  id="btn-reset-demo-data"
                  onClick={handleResetClick}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer border border-slate-200"
                  title="Reset all demo patients back to clean initial states"
                >
                  Reset Demo Data
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INITIAL_PATIENTS.map(patient => (
              <button
                key={patient.id}
                id={`btn-demo-${patient.id}`}
                onClick={() => onSelectDemoPatient(patient)}
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 transition-all group focus:outline-hidden relative overflow-hidden"
              >
                {/* Demo Watermark Tag */}
                <span className="absolute top-2 right-2 text-[9px] font-extrabold text-slate-300 group-hover:text-teal-400 select-none uppercase tracking-widest">
                  DEMO
                </span>

                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-md">
                    #{patient.tokenNumber}
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    patient.status === 'Urgent'
                      ? 'bg-red-100 text-red-700 border border-red-200'
                      : patient.status === 'Needs Review'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {patient.status}
                  </span>
                </div>

                <div className="font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                  {patient.demographics.name}
                </div>
                <div className="text-xs text-slate-500 mb-2">
                  {patient.demographics.age}Y &bull; {patient.department}
                </div>

                <div className="text-xs text-slate-700 line-clamp-2 bg-slate-50 group-hover:bg-white p-2 rounded-lg border border-slate-100 mb-3">
                  <strong>Complaint:</strong> {patient.chiefComplaint.primaryComplaint}
                </div>

                <div className="flex items-center text-xs font-bold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Dossier</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Highlights Grid - Interactive Exploration Cards */}
        <div className="max-w-5xl mx-auto mt-16">
          <div className="text-center mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
              Interactive System Capabilities
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              Click Any Module to Test Drive Live Functionality
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            <button
              id="card-feat-voice-touch"
              type="button"
              onClick={onOpenVoiceTouchDemo}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-teal-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Mic className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-teal-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Test Voice</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
                Voice & Touch Adaptive UI
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Patients can speak naturally in their mother tongue or tap large, intuitive touchscreen buttons and pain visualizers.
              </p>
            </button>

            <button
              id="card-feat-ayush"
              type="button"
              onClick={onOpenAyushDemo}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-amber-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Leaf className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Open AYUSH</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-amber-800 transition-colors">
                AYUSH / Ayurveda Mode
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Integrated Dasha-vidha & Ashtavidha pariksha capturing Prakriti, Agni, Koshtha, Ahara, and Vihara lifestyle patterns.
              </p>
            </button>

            <button
              id="card-feat-red-flag"
              type="button"
              onClick={onOpenRedFlagDemo}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-red-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <AlertOctagon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-red-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Simulate Triage</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-red-700 transition-colors">
                Rule-Based Red-Flag Safety
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Immediate triage alerts for acute ischemic chest discomfort, stroke symptoms, and extreme vitals without making medical diagnoses.
              </p>
            </button>

            <button
              id="card-feat-ocr"
              type="button"
              onClick={onOpenOcrDemo}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Upload Document</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-blue-700 transition-colors">
                OCR Document Digitizer
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Extracts prior prescriptions, discharge summaries, and lab values with reference ranges and neutral status badges.
              </p>
            </button>

            <button
              id="card-feat-languages"
              type="button"
              onClick={onOpenLanguageSelector}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Languages className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Switch Language</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors">
                8 Regional Languages
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Full UI support for English, Hindi, Tamil, Telugu, Malayalam, Kannada, Bengali, and Marathi with voice prompts.
              </p>
            </button>

            <button
              id="card-feat-abdm"
              type="button"
              onClick={onOpenAbdmDemo}
              className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-purple-500 hover:shadow-md transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-purple-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>View FHIR Bundle</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-1 group-hover:text-purple-700 transition-colors">
                ABDM / FHIR R4 Architecture
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Standardized FHIR Bundle mapping for Patient, Encounter, Condition, Medication, Observation, and DocumentReference.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Trust & Safety Disclaimer Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 px-4 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <span className="text-slate-200 font-bold text-sm block mb-1">
              ClinIQ — AI Clinical History & Patient Intake Platform
            </span>
            <p className="text-slate-400 text-xs max-w-xl">
              Strict Non-Diagnostic Guarantee: ClinIQ is an information collection and organization platform. It does not provide medical diagnoses, treatment advice, or prescriptions. All generated summaries require physician review.
            </p>
          </div>
          <div className="text-slate-500 font-mono text-[11px]">
            Demonstration Prototype &bull; Indian Hospital Standards &bull; ABDM Compliant Architecture
          </div>
        </div>
      </footer>
    </div>
  );
};
