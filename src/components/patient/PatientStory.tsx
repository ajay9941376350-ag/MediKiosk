import React from 'react';
import { PatientRecord, TimelineEvent } from '../../types';
import { 
  HeartPulse, 
  Calendar, 
  Pill, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Activity, 
  ArrowRight,
  Stethoscope,
  TrendingUp,
  Award
} from 'lucide-react';

interface PatientStoryProps {
  patient: PatientRecord;
  onClose?: () => void;
}

export const PatientStory: React.FC<PatientStoryProps> = ({ patient, onClose }) => {
  const isUrgent = patient.status === 'Urgent' || (patient.alerts && patient.alerts.some(a => a.priority === 'Urgent'));
  const isVerified = patient.physicianConfirmedHistory || patient.status === 'Consultation Completed';

  // Extract timeline events or build sensible sequence
  const events: TimelineEvent[] = (patient.timeline && patient.timeline.length > 0)
    ? patient.timeline
    : [
        {
          id: 'ev-1',
          date: 'Past Year',
          title: 'Initial Diagnosis & Chronic Care',
          category: 'Consultation',
          summary: patient.pastMedicalHistory?.map(p => p.condition).join(', ') || 'General health evaluation',
        },
        {
          id: 'ev-2',
          date: 'Today',
          title: 'OPD Clinical Intake',
          category: 'Consultation',
          summary: patient.chiefComplaint?.primaryComplaint || 'Routine assessment',
        }
      ];

  // Pain severity calculation for progression display
  const currentSeverity = patient.chiefComplaint?.severity || 5;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden max-w-5xl mx-auto">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Patient Journey Map &bull; Signature Clinical Narrative</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {patient.demographics.name}'s Health Story
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Token #{patient.tokenNumber} &bull; {patient.demographics.age}Y &bull; {patient.demographics.gender} &bull; {patient.department}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm ${
              isVerified 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}>
              <ShieldCheck className="w-4 h-4" />
              <span>{isVerified ? 'Physician Confirmed Record' : 'AI Draft — Doctor Review Pending'}</span>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Close Journey &times;
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Section 1: Symptom Progression Visualization */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Symptom Progression & Pain Trajectory</h3>
                <span className="text-xs text-slate-500">Onset timeline and peak intensity curve</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Peak Severity:</span>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-mono font-bold ${
                currentSeverity >= 7 ? 'bg-red-100 text-red-700 border border-red-200' :
                currentSeverity >= 4 ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                'bg-emerald-100 text-emerald-700 border border-emerald-200'
              }`}>
                {currentSeverity} / 10
              </span>
            </div>
          </div>

          {/* Progression Visual Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-600 font-medium">
              <span>First Onset ({patient.chiefComplaint?.duration || 'Earlier'})</span>
              <span>Progression / Exacerbation</span>
              <span className="font-bold text-teal-900">Today's Presentation</span>
            </div>

            <div className="h-4 bg-slate-200 rounded-full overflow-hidden flex">
              <div className="w-1/3 bg-teal-300" title="Mild onset" />
              <div className="w-1/3 bg-amber-400" title="Progressive symptoms" />
              <div 
                className={`h-full transition-all duration-700 ${currentSeverity >= 7 ? 'bg-red-500 w-1/3' : 'bg-teal-600 w-1/3'}`} 
                title="Current status"
              />
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 mt-2">
              <strong>Clinical Character:</strong> {patient.chiefComplaint?.primaryComplaint || 'Health checkup'}. 
              {patient.chiefComplaint?.painCharacter ? ` Described as ${patient.chiefComplaint.painCharacter}.` : ''}
              {patient.chiefComplaint?.location ? ` Localized to: ${patient.chiefComplaint.location}.` : ''}
              {patient.chiefComplaint?.associatedSymptoms && patient.chiefComplaint.associatedSymptoms.length > 0 ? (
                <span> Associated with: {patient.chiefComplaint.associatedSymptoms.join(', ')}.</span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Section 2: Chronological Journey Milestones */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Chronological Medical Milestones</h3>
                <span className="text-xs text-slate-500">Synthesized timeline from prior files and kiosk intake</span>
              </div>
            </div>
          </div>

          <div className="relative pl-6 border-l-2 border-teal-200 space-y-6">
            {events.map((ev, idx) => (
              <div key={ev.id || idx} className="relative group">
                <div className="absolute -left-[31px] top-1 w-6 h-6 rounded-full border-2 border-teal-600 bg-white flex items-center justify-center text-teal-700 font-bold text-xs shadow-xs">
                  {idx + 1}
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-teal-400 transition-colors shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-slate-900 text-sm">{ev.title}</span>
                    <span className="text-xs text-slate-400 font-mono">{ev.date || ev.dateStr || `${ev.year || '2026'}`}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200">
                      {ev.category || ev.eventType || 'Medical Event'}
                    </span>
                    {ev.facility && <span className="text-xs text-slate-500">&bull; {ev.facility}</span>}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ev.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Medication Journey & Allergies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Active Regimen */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Pill className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Active Medication Journey
              </h4>
            </div>

            {patient.currentMedications && patient.currentMedications.length > 0 ? (
              <div className="space-y-2">
                {patient.currentMedications.map((med, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900 block">{med.medicineName}</span>
                      <span className="text-slate-500">{med.dosage} &bull; {med.frequency}</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center">No regular medications declared.</p>
            )}
          </div>

          {/* Allergy Safety Shield */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-rose-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Allergy & Hypersensitivity Profile
              </h4>
            </div>

            {patient.allergies && patient.allergies.length > 0 ? (
              <div className="space-y-2">
                {patient.allergies.map((all, i) => (
                  <div key={i} className="p-3 bg-rose-50/60 rounded-xl border border-rose-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-rose-900 block">{all.allergen}</span>
                      <span className="text-rose-700">{all.allergyType} &bull; Reaction: {all.reaction}</span>
                    </div>
                    <span className="text-[10px] font-bold text-rose-800 bg-rose-200/80 px-2 py-0.5 rounded-full">
                      {all.severity}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center">No known drug or food allergies.</p>
            )}
          </div>
        </div>

        {/* Section 4: Physician Verification Guarantee */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Clinical Safety Protocol:</strong> This patient journey map is synthesized from patient self-reporting, smart kiosk intake questionnaires, and digitized document OCR. <em>AI-generated draft — physician verification required before diagnostic or therapeutic decisions.</em>
          </div>
        </div>
      </div>
    </div>
  );
};
