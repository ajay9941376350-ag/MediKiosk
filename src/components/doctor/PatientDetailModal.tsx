import React, { useState } from 'react';
import { PatientRecord, DoctorNote } from '../../types';
import { addDoctorNote, confirmPatientHistory, completePatientConsultation, requestAiSummary } from '../../services/api';
import { PatientStory } from '../patient/PatientStory';
import { 
  X, 
  Stethoscope, 
  CheckCircle2, 
  AlertOctagon, 
  FileText, 
  Calendar, 
  Pill, 
  Clock, 
  Edit3, 
  Save, 
  Plus, 
  Sparkles, 
  Leaf, 
  Activity, 
  ShieldCheck, 
  User,
  TrendingUp
} from 'lucide-react';

interface PatientDetailModalProps {
  patient: PatientRecord;
  isOpen: boolean;
  onClose: () => void;
  onPatientUpdated: (updated: PatientRecord) => void;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
  patient,
  isOpen,
  onClose,
  onPatientUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'story' | 'history' | 'ayush' | 'documents' | 'timeline' | 'notes' | 'summary'>('overview');
  const [newNoteText, setNewNoteText] = useState('');
  const [newPrescription, setNewPrescription] = useState('');
  const [newAdvice, setNewAdvice] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Editable summary state
  const [summaryText, setSummaryText] = useState(patient.aiGeneratedSummary || '');
  const [isEditingSummary, setIsEditingSummary] = useState(false);

  if (!isOpen) return null;

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    setIsSavingNote(true);
    try {
      const added = await addDoctorNote(patient.id, {
        note: newNoteText,
        prescriptionsPrescribed: newPrescription,
        advice: newAdvice,
        doctorName: 'Dr. Vikram Sen (Attending Physician)',
      });

      const updatedNotes = [...(patient.doctorNotes || []), added];
      const updatedRecord = { ...patient, doctorNotes: updatedNotes };
      onPatientUpdated(updatedRecord);
      setNewNoteText('');
      setNewPrescription('');
      setNewAdvice('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleConfirmHistory = async () => {
    setIsConfirming(true);
    try {
      await confirmPatientHistory(patient.id);
      const updated = { ...patient, physicianConfirmedHistory: true, status: 'History Completed' as const };
      onPatientUpdated(updated);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCompleteConsultation = async () => {
    setIsCompleting(true);
    try {
      await completePatientConsultation(patient.id);
      const updated = { ...patient, status: 'Consultation Completed' as const };
      onPatientUpdated(updated);
      onClose();
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div 
        id="modal-patient-dossier"
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold px-2.5 py-1 bg-teal-500/20 text-teal-300 border border-teal-500/40 rounded-lg">
              #{patient.tokenNumber}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{patient.demographics.name}</h3>
                <span className="text-xs text-slate-400">
                  ({patient.demographics.age}Y &bull; {patient.demographics.gender})
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  patient.status === 'Urgent'
                    ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                    : patient.status === 'History Completed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                }`}>
                  {patient.status}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                UHID: {patient.demographics.patientId} &bull; ABHA: {patient.demographics.abhaDemoId} &bull; Dept: {patient.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!patient.physicianConfirmedHistory ? (
              <button
                type="button"
                id="btn-doc-confirm-history"
                disabled={isConfirming}
                onClick={handleConfirmHistory}
                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isConfirming ? 'Confirming...' : 'Confirm History'}</span>
              </button>
            ) : (
              <span className="px-3 py-1 bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Physician Verified</span>
              </span>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview', icon: <User className="w-3.5 h-3.5" /> },
            { id: 'story', label: 'Patient Story (Journey)', icon: <TrendingUp className="w-3.5 h-3.5 text-teal-600" /> },
            { id: 'history', label: 'Clinical History', icon: <Activity className="w-3.5 h-3.5" /> },
            ...(patient.ayushHistory?.isAyushMode ? [{ id: 'ayush', label: 'AYUSH Dossier', icon: <Leaf className="w-3.5 h-3.5" /> }] : []),
            { id: 'documents', label: `Documents (${patient.documents.length})`, icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'timeline', label: `Timeline (${patient.timeline.length})`, icon: <Calendar className="w-3.5 h-3.5" /> },
            { id: 'notes', label: `Doctor Notes (${patient.doctorNotes?.length || 0})`, icon: <Stethoscope className="w-3.5 h-3.5" /> },
            { id: 'summary', label: 'AI Structured Summary', icon: <Sparkles className="w-3.5 h-3.5" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Urgent Alert Banner if present */}
          {patient.alerts && patient.alerts.length > 0 && (
            <div className="p-4 bg-red-50 border-2 border-red-400 rounded-2xl flex items-start gap-3">
              <AlertOctagon className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-700 block">
                  Urgent Clinical Safety Alert
                </span>
                <p className="text-sm font-semibold text-red-950">
                  {patient.alerts.map(a => a.description).join('; ')}
                </p>
              </div>
            </div>
          )}

          {/* TAB: PATIENT STORY */}
          {activeTab === 'story' && (
            <div className="space-y-4">
              <PatientStory patient={patient} />
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Chief Complaint Reported by Patient
                  </span>
                  <div className="text-lg font-bold text-slate-900 mb-1">
                    {patient.chiefComplaint.primaryComplaint}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 text-slate-700">
                      Duration: <strong>{patient.chiefComplaint.duration}</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 text-slate-700">
                      Severity: <strong>{patient.chiefComplaint.severity} / 10</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 text-slate-700">
                      Character: <strong>{patient.chiefComplaint.painCharacter || 'N/A'}</strong>
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Known Chronic Comorbidities
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {patient.pastMedicalHistory.length === 0 ? (
                      <span className="text-xs text-slate-500 italic">No chronic illnesses reported</span>
                    ) : (
                      patient.pastMedicalHistory.map((m, i) => (
                        <span key={i} className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800">
                          {m.condition} ({m.durationYears || 1} yrs)
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Allergies
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {patient.allergies.length === 0 ? (
                      <span className="text-xs text-emerald-700 font-medium">No known drug allergies reported</span>
                    ) : (
                      patient.allergies.map((a, i) => (
                        <span key={i} className="px-3 py-1.5 bg-red-100 text-red-800 border border-red-200 rounded-xl text-xs font-bold">
                          {a.allergen}: {a.reaction} ({a.severity})
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Vitals placeholder & Quick Stats */}
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
                    Kiosk Recorded Parameters
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Language:</span>
                      <span className="font-bold text-slate-900">{patient.preferredLanguage.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Consent Verified:</span>
                      <span className="font-bold text-emerald-600">Yes &bull; Digital</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Dietary Pattern:</span>
                      <span className="font-bold text-slate-900">{patient.personalHistory.diet}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Tobacco / Alcohol:</span>
                      <span className="font-bold text-slate-900">
                        {patient.personalHistory.smoking ? 'Smoker' : 'Non-smoker'} &bull; {patient.personalHistory.alcohol ? 'Alcohol +' : 'Alcohol -'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 text-xs text-teal-950">
                  <span className="font-bold block mb-1 text-teal-900">Physician Action Guidance</span>
                  <p className="leading-relaxed">
                    Review the AI Structured Summary tab, confirm findings, and enter consultation prescriptions/advice below before marking complete.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CLINICAL HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-5">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <h4 className="font-bold text-sm text-slate-900 mb-2">History of Present Illness (HPI)</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Patient presents with {patient.chiefComplaint.primaryComplaint} of {patient.chiefComplaint.duration} duration, described as {patient.chiefComplaint.painCharacter || 'discomfort'} rated {patient.chiefComplaint.severity}/10. Location: {patient.chiefComplaint.location || 'Reported site'}. Associated complaints: {(patient.chiefComplaint.associatedSymptoms || []).join(', ') || 'None reported'}.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <h4 className="font-bold text-sm text-slate-900 mb-2">Current Regular Medications</h4>
                  <ul className="text-xs text-slate-700 space-y-1">
                    {patient.currentMedications.map((m, i) => (
                      <li key={i}>&bull; <strong>{m.medicineName}</strong> {m.dosage} ({m.frequency})</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <h4 className="font-bold text-sm text-slate-900 mb-2">Review of Systems (ROS)</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(patient.reviewOfSystems).map(([k, v]) => (
                      <div key={k} className="flex justify-between py-0.5 border-b border-slate-200">
                        <span className="capitalize text-slate-500">{k}:</span>
                        <span className={v === 'Positive' ? 'font-bold text-amber-600' : 'text-slate-800'}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: AYUSH */}
          {activeTab === 'ayush' && patient.ayushHistory && (
            <div className="space-y-5">
              <div className="p-5 bg-amber-50/70 border border-amber-200 rounded-2xl">
                <h4 className="font-extrabold text-sm text-amber-950 mb-3 flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-amber-700" />
                  <span>Ayurvedic Clinical Pariksha Findings</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-amber-200">
                    <span className="text-slate-500 block">Prakriti</span>
                    <strong className="text-slate-900 text-sm">{patient.ayushHistory.prakriti}</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-amber-200">
                    <span className="text-slate-500 block">Agni (Digestion)</span>
                    <strong className="text-slate-900 text-sm">{patient.ayushHistory.agni}</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-amber-200">
                    <span className="text-slate-500 block">Koshtha</span>
                    <strong className="text-slate-900 text-sm">{patient.ayushHistory.koshtha}</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-amber-200">
                    <span className="text-slate-500 block">Sattva (Mental)</span>
                    <strong className="text-slate-900 text-sm">{patient.ayushHistory.sattva}</strong>
                  </div>
                </div>

                <div className="mt-4 text-xs text-amber-950 space-y-1">
                  <p><strong>Ahara Pattern:</strong> {patient.ayushHistory.aharaHabits}</p>
                  <p><strong>Vihara Pattern:</strong> {patient.ayushHistory.viharaHabits}</p>
                  <p><strong>Samprapti Notes:</strong> {patient.ayushHistory.sampraptiNotes}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              {patient.documents.map(doc => (
                <div key={doc.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{doc.fileName}</h4>
                      <p className="text-xs text-slate-500">{doc.hospitalOrClinic} &bull; Dr. {doc.doctorName} &bull; {doc.documentDate}</p>
                    </div>
                    <span className="px-2.5 py-0.5 text-xs font-bold bg-teal-100 text-teal-800 rounded-full">
                      Confidence: {doc.confidenceScore}%
                    </span>
                  </div>

                  {doc.extractedInvestigations && doc.extractedInvestigations.length > 0 && (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 font-bold text-slate-600 border-b border-slate-200">
                          <tr>
                            <th className="p-2.5">Test</th>
                            <th className="p-2.5">Result</th>
                            <th className="p-2.5">Reference</th>
                            <th className="p-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {doc.extractedInvestigations.map((inv, i) => (
                            <tr key={i}>
                              <td className="p-2.5 font-semibold">{inv.testName}</td>
                              <td className="p-2.5 font-mono font-bold">{inv.result}</td>
                              <td className="p-2.5 text-slate-500">{inv.referenceRange}</td>
                              <td className="p-2.5">
                                <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                                  inv.status === 'Critical' ? 'bg-red-100 text-red-700' : inv.status === 'Needs Review' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {inv.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <div className="relative pl-6 border-l-2 border-teal-300 space-y-4">
                {patient.timeline.map(item => (
                  <div key={item.id} className="relative">
                    <div className="absolute -left-[31px] top-1 w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-bold">
                      &bull;
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                      <span className="font-mono text-teal-800 font-bold">{item.date}</span>
                      <h5 className="font-bold text-slate-900 mt-0.5">{item.title}</h5>
                      <p className="text-slate-600 mt-0.5">{item.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: DOCTOR NOTES & PRESCRIPTION */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <form onSubmit={handleAddNote} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  <span>Consulting Physician Clinical Entry</span>
                </h4>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Doctor Impression & Clinical Notes</label>
                  <textarea
                    rows={3}
                    required
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    placeholder="Enter clinical examination findings, auscultation, diagnosis, and plan..."
                    className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs focus:border-teal-500 outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Prescriptions Prescribed</label>
                    <input
                      type="text"
                      value={newPrescription}
                      onChange={e => setNewPrescription(e.target.value)}
                      placeholder="e.g. Tab Sorbitrate 5mg SOS, Tab Atorva 40mg..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:border-teal-500 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Advice & Follow-up Plan</label>
                    <input
                      type="text"
                      value={newAdvice}
                      onChange={e => setNewAdvice(e.target.value)}
                      placeholder="e.g. ECG repeat in 3 days, low-salt diet..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:border-teal-500 outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingNote}
                    className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingNote ? 'Saving...' : 'Add Note to Patient Dossier'}</span>
                  </button>
                </div>
              </form>

              {/* Past Doctor Notes */}
              <div className="space-y-3">
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500">Consultation History Log</h5>
                {patient.doctorNotes && patient.doctorNotes.length > 0 ? (
                  patient.doctorNotes.map(note => (
                    <div key={note.id} className="p-4 bg-white border border-slate-200 rounded-xl text-xs space-y-1.5">
                      <div className="flex justify-between items-center text-slate-500 border-b border-slate-100 pb-1">
                        <strong className="text-slate-900">{note.doctorName}</strong>
                        <span className="font-mono">{new Date(note.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">{note.note}</p>
                      {note.prescriptionsPrescribed && (
                        <div className="p-2 bg-slate-50 rounded-lg text-slate-700">
                          <strong>Rx:</strong> {note.prescriptionsPrescribed}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No notes recorded yet.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB: AI STRUCTURED SUMMARY */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Physician-Facing Synopsis
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingSummary(!isEditingSummary)}
                  className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEditingSummary ? 'View Mode' : 'Edit Summary'}</span>
                </button>
              </div>

              {isEditingSummary ? (
                <textarea
                  rows={14}
                  value={summaryText}
                  onChange={e => setSummaryText(e.target.value)}
                  className="w-full p-4 border border-slate-300 rounded-xl font-mono text-xs leading-relaxed text-slate-800 outline-hidden"
                />
              ) : (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl whitespace-pre-line text-xs font-sans text-slate-800 leading-relaxed">
                  {summaryText || patient.aiGeneratedSummary || 'No summary generated.'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Status: <strong className="text-slate-800">{patient.status}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
            >
              Close Dossier
            </button>

            {patient.status !== 'Consultation Completed' && (
              <button
                type="button"
                id="btn-complete-consultation"
                disabled={isCompleting}
                onClick={handleCompleteConsultation}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isCompleting ? 'Completing...' : 'Mark Consultation Completed'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
