import React, { useState, useEffect } from 'react';
import { PatientRecord } from '../../types';
import { requestAiSummary } from '../../services/api';
import { 
  FileText, 
  Sparkles, 
  Edit3, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ShieldCheck, 
  Printer, 
  Download,
  Check
} from 'lucide-react';

interface StepReviewSummaryProps {
  patient: PatientRecord;
  onUpdatePatient: (updated: Partial<PatientRecord>) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export const StepReviewSummary: React.FC<StepReviewSummaryProps> = ({
  patient,
  onUpdatePatient,
  onConfirm,
  onBack,
}) => {
  const [summaryText, setSummaryText] = useState(patient.aiGeneratedSummary || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!summaryText) {
      handleGenerate();
    }
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const summary = await requestAiSummary(patient);
      setSummaryText(summary);
      onUpdatePatient({ aiGeneratedSummary: summary });
    } catch (e) {
      console.warn('Summary generation error:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    onUpdatePatient({ aiGeneratedSummary: summaryText });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
              Clinical Pre-Consultation Summary
            </span>
            <h3 className="text-2xl font-black text-slate-900 font-display mt-1">
              Physician-Ready Clinical Summary
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Structured synopsis prepared for Dr. attending OPD Room #{patient.department === 'Cardiology' ? '204' : '102'}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-regen-summary"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Synthesizing...' : 'Regenerate'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'View Mode' : 'Edit Text'}</span>
            </button>
          </div>
        </div>

        {/* Highlighted Red Flags if any */}
        {patient.alerts && patient.alerts.length > 0 && (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-700 block">
                Highlighted Triage Alert
              </span>
              <p className="text-xs sm:text-sm font-semibold text-red-950">
                {patient.alerts.map(a => a.description).join('; ')}
              </p>
            </div>
          </div>
        )}

        {/* Structured Summary Paper View */}
        <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-6 relative">
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                rows={16}
                value={summaryText}
                onChange={e => setSummaryText(e.target.value)}
                className="w-full p-4 bg-white border border-slate-300 rounded-xl font-mono text-xs text-slate-800 leading-relaxed focus:border-teal-500 outline-hidden"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Edits</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-line font-sans text-slate-800">
              {summaryText || (
                <div className="py-12 text-center text-slate-400">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 text-teal-600 animate-pulse" />
                  <span>Generating structured clinical history...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Physician Disclaimer Mandate */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold block mb-0.5">Physician Verification Requirement:</strong>
            <p>
              *AI-generated extraction — physician verification required.* This summary organizes patient-reported history and digitized records for convenience. The consulting doctor will review, adjust, and confirm all findings during the consultation.
            </p>
          </div>
        </div>

        {/* Navigation / Confirmation */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            &larr; Back to Timeline
          </button>

          <button
            type="button"
            id="btn-confirm-intake"
            onClick={onConfirm}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Confirm & Submit Intake</span>
          </button>
        </div>
      </div>
    </div>
  );
};
