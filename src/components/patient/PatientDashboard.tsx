import React, { useState, useEffect } from 'react';
import { PatientRecord, LanguageCode } from '../../types';
import { fetchPatientByIdFromDB, fetchHistoryAnswersFromDB, createOrUpdatePatientInDB } from '../../services/database';
import { 
  User, 
  FileText, 
  Upload, 
  Eye, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ChevronRight, 
  Sparkles, 
  Shield, 
  RefreshCw,
  Calendar,
  Languages,
  ArrowRight,
  Stethoscope
} from 'lucide-react';

interface PatientDashboardProps {
  patient: PatientRecord;
  onStartHistory: () => void;
  onUploadDocument: () => void;
  onViewSummary: () => void;
  onSelectLanguage: (lang: LanguageCode) => void;
  onRefresh: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  patient,
  onStartHistory,
  onUploadDocument,
  onViewSummary,
  onSelectLanguage,
  onRefresh,
}) => {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [answersCount, setAnswersCount] = useState(0);

  useEffect(() => {
    const loadAnswers = async () => {
      try {
        const answers = await fetchHistoryAnswersFromDB(patient.id);
        setAnswersCount(answers.length);
      } catch (e) {
        // Ignore
      }
    };
    loadAnswers();
  }, [patient.id]);

  // Calculate history completion percentage
  const calculateCompletion = () => {
    let score = 20; // demographic info done
    if (patient.consentGiven) score += 15;
    if (patient.chiefComplaint?.primaryComplaint) score += 20;
    if (answersCount > 0 || (patient.pastMedicalHistory && patient.pastMedicalHistory.length > 0)) score += 20;
    if (patient.documents && patient.documents.length > 0) score += 15;
    if (patient.status === 'History Completed' || patient.status === 'Consultation Completed') score = 100;
    return Math.min(100, score);
  };

  const completionPercent = calculateCompletion();
  const isUrgent = patient.status === 'Urgent' || (patient.alerts && patient.alerts.some(a => a.priority === 'Urgent'));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-400/20 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/30 text-teal-200 text-xs font-bold border border-teal-400/30 tracking-wide uppercase">
                Patient Self-Service Portal
              </span>
              <span className="text-xs text-teal-200/80 font-mono">
                Code: {patient.patientCode || patient.demographics.patientCode || 'CLIN-1000'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome, {patient.demographics.name || 'Patient'}
            </h1>
            <p className="text-sm text-teal-100 mt-1 max-w-xl">
              Complete your pre-consultation intake or digitize past prescriptions so your physician has your complete organized clinical record.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center min-w-[170px] shrink-0">
            <span className="text-[11px] font-bold text-teal-200 uppercase tracking-wider block">OPD Token</span>
            <div className="text-3xl font-black text-white tracking-tight my-0.5">{patient.tokenNumber}</div>
            <span className="text-xs text-teal-100 font-medium">{patient.department}</span>
          </div>
        </div>
      </div>

      {/* Urgent Warning if red flag active */}
      {isUrgent && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-5 flex items-start gap-4 shadow-sm animate-in fade-in">
          <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-bold text-rose-900">
              Possible Urgent Clinical Indicator Detected
            </h3>
            <p className="text-xs text-rose-700 mt-1">
              Your reported symptoms contain signs requiring immediate clinical review. Please alert the OPD triage desk or nursing station immediately.
            </p>
            {patient.alerts && patient.alerts.length > 0 && (
              <div className="mt-2 space-y-1">
                {patient.alerts.filter(a => a.priority === 'Urgent').map((alert) => (
                  <div key={alert.id} className="text-xs font-semibold text-rose-800 bg-rose-100/80 px-2.5 py-1 rounded-lg">
                    • {alert.description}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Status */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Intake Status</span>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-2.5 h-2.5 rounded-full ${
              patient.status === 'Consultation Completed' ? 'bg-emerald-500' :
              patient.status === 'History Completed' ? 'bg-teal-500' :
              patient.status === 'Urgent' ? 'bg-rose-500' : 'bg-amber-500'
            }`} />
            <span className="text-sm font-bold text-slate-800">{patient.status}</span>
          </div>
        </div>

        {/* Completion Progress */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Intake Completion</span>
            <span className="font-bold text-teal-700">{completionPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
            <div 
              className="bg-teal-600 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${completionPercent}%` }} 
            />
          </div>
        </div>

        {/* Documents Uploaded */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Documents Uploaded</span>
          <div className="text-lg font-bold text-slate-800 mt-1 flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-600" />
            <span>{patient.documents?.length || 0} Files</span>
          </div>
        </div>

        {/* Selected Language */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Preferred Language</span>
          <div className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-2">
            <Languages className="w-4 h-4 text-teal-600" />
            <span className="capitalize">{patient.preferredLanguage === 'hi' ? 'Hindi (हिंदी)' : patient.preferredLanguage === 'ta' ? 'Tamil (தமிழ்)' : patient.preferredLanguage === 'te' ? 'Telugu (తెలుగు)' : 'English'}</span>
          </div>
        </div>
      </div>

      {/* Primary Actions (Requested Section 4: 4 Big Buttons) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Patient Intake Operations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Button 1: START / RESUME HISTORY */}
          <button
            onClick={onStartHistory}
            className="flex flex-col items-start justify-between p-5 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl shadow-md transition-all hover:translate-y-[-2px] group text-left"
          >
            <div className="p-2.5 bg-white/20 rounded-xl mb-3">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xs font-bold text-teal-100 uppercase tracking-wider block">
                {completionPercent > 20 && completionPercent < 100 ? 'In Progress' : 'Clinical Interview'}
              </span>
              <span className="text-base font-extrabold text-white mt-0.5 block">
                {completionPercent > 20 && completionPercent < 100 ? 'Resume History' : 'Start History'}
              </span>
              <p className="text-[11px] text-teal-100 mt-1">
                AI interactive questions, voice input & symptoms.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
              <span>{completionPercent >= 100 ? 'Review Intake' : 'Continue'}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Button 2: UPLOAD DOCUMENT */}
          <button
            onClick={onUploadDocument}
            className="flex flex-col items-start justify-between p-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-md transition-all hover:translate-y-[-2px] group text-left"
          >
            <div className="p-2.5 bg-white/10 rounded-xl mb-3">
              <Upload className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Digitize Records</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">Upload Document</span>
              <p className="text-[11px] text-slate-300 mt-1">
                Prescriptions, lab reports, discharge slips.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-teal-300 group-hover:translate-x-1 transition-transform">
              <span>Add Records</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Button 3: VIEW SUMMARY */}
          <button
            onClick={onViewSummary}
            className="flex flex-col items-start justify-between p-5 bg-white hover:bg-teal-50/60 text-slate-800 border-2 border-slate-200 hover:border-teal-400 rounded-2xl shadow-xs transition-all hover:translate-y-[-2px] group text-left"
          >
            <div className="p-2.5 bg-teal-50 rounded-xl mb-3 text-teal-700">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Physician Summary</span>
              <span className="text-base font-extrabold text-slate-900 mt-0.5 block">View Summary</span>
              <p className="text-[11px] text-slate-500 mt-1">
                Examine structured clinical history draft.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-teal-700 group-hover:translate-x-1 transition-transform">
              <span>View Record</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Button 4: CONSULTATION STATUS */}
          <button
            onClick={() => setShowStatusModal(true)}
            className="flex flex-col items-start justify-between p-5 bg-white hover:bg-teal-50/60 text-slate-800 border-2 border-slate-200 hover:border-teal-400 rounded-2xl shadow-xs transition-all hover:translate-y-[-2px] group text-left"
          >
            <div className="p-2.5 bg-slate-100 rounded-xl mb-3 text-slate-700">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Queue Tracker</span>
              <span className="text-base font-extrabold text-slate-900 mt-0.5 block">Consultation Status</span>
              <p className="text-[11px] text-slate-500 mt-1">
                Estimated wait time & OPD chamber info.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-teal-700 group-hover:translate-x-1 transition-transform">
              <span>Check Live Status</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>

      {/* Structured Clinical Intake Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Chief Complaint & HPI snapshot */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" />
              <span>Current Chief Complaint & Symptoms</span>
            </h3>
            {patient.chiefComplaint?.primaryComplaint && (
              <span className="text-[11px] font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                Severity {patient.chiefComplaint.severity}/10
              </span>
            )}
          </div>

          {patient.chiefComplaint?.primaryComplaint ? (
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-500 block font-medium">Primary Reason for Visit:</span>
                <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                  {patient.chiefComplaint.primaryComplaint}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">
                  Duration: {patient.chiefComplaint.duration || 'Not specified'} • Location: {patient.chiefComplaint.location || 'General'}
                </span>
              </div>

              {patient.chiefComplaint.associatedSymptoms && patient.chiefComplaint.associatedSymptoms.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-600 block mb-1.5">Associated Symptoms:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {patient.chiefComplaint.associatedSymptoms.map((sym, i) => (
                      <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                        {sym}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No chief complaint recorded yet.</p>
              <button
                onClick={onStartHistory}
                className="mt-3 px-3 py-1.5 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700"
              >
                Start Clinical History
              </button>
            </div>
          )}
        </div>

        {/* Uploaded Documents List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              <span>Digitized Documents ({patient.documents?.length || 0})</span>
            </h3>
            <button
              onClick={onUploadDocument}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload More</span>
            </button>
          </div>

          {patient.documents && patient.documents.length > 0 ? (
            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {patient.documents.map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl border border-slate-200 hover:border-teal-300 transition-colors flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">{doc.fileName}</span>
                      <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-medium">
                        {doc.documentType}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {doc.hospitalOrClinic} • Date: {doc.documentDate}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Extracted
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No prior documents uploaded.</p>
              <button
                onClick={onUploadDocument}
                className="mt-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-900"
              >
                Upload Prescription / Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Consultation Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 relative">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-teal-600" />
                <span>Live OPD Consultation Status</span>
              </h3>
              <button
                onClick={() => setShowStatusModal(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 text-center">
                <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block">Current Token</span>
                <div className="text-4xl font-black text-teal-900 my-1">{patient.tokenNumber}</div>
                <span className="text-xs text-teal-700 font-medium">{patient.department} Chamber 104</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Doctor Assigned</span>
                  <span className="font-bold text-slate-800">Dr. Neha Sharma, MD</span>
                </div>
                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">History Status</span>
                  <span className={`font-bold ${patient.physicianConfirmedHistory ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {patient.physicianConfirmedHistory ? 'Verified by Physician' : 'AI Draft Pending Review'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Estimated Queue Position</span>
                  <span className="font-bold text-slate-800">2 Patients Ahead (~10 mins)</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-600 flex items-start gap-2">
                <Shield className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  Please remain in the OPD waiting lounge. Your token will be called on the display screen when the doctor is ready.
                </span>
              </div>

              <button
                onClick={() => setShowStatusModal(false)}
                className="w-full py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 transition-colors"
              >
                Close Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
