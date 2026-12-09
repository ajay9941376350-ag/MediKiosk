import React, { useState } from 'react';
import { PatientRecord } from '../../types';
import { AbdmModal } from '../common/AbdmModal';
import { 
  CheckCircle2, 
  Layers, 
  FileText, 
  Home, 
  Clock, 
  Building2, 
  Printer, 
  Download, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface StepCompleteProps {
  patient: PatientRecord;
  onReturnHome: () => void;
}

export const StepComplete: React.FC<StepCompleteProps> = ({ patient, onReturnHome }) => {
  const [showAbdmModal, setShowAbdmModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 sm:p-12 text-center space-y-8">
        {/* Success badge */}
        <div>
          <div className="w-20 h-20 rounded-3xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto mb-4 shadow-sm animate-in zoom-in-95">
            <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 font-display mb-2">
            Intake Completed Successfully!
          </h2>
          <p className="text-base sm:text-lg text-slate-600 max-w-lg mx-auto leading-relaxed">
            "Your medical history has been successfully prepared. Your doctor can now review your information before the consultation."
          </p>
        </div>

        {/* Token Card */}
        <div className="bg-gradient-to-br from-teal-50 to-slate-50 border-2 border-teal-500/40 rounded-3xl p-6 sm:p-8 max-w-md mx-auto shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-100 px-3 py-1 rounded-full">
            OPD Queue Token
          </span>
          <div className="text-5xl sm:text-6xl font-black text-teal-900 font-mono my-3 tracking-tight">
            #{patient.tokenNumber}
          </div>
          <div className="text-sm font-bold text-slate-700 flex items-center justify-center gap-2">
            <Building2 className="w-4 h-4 text-teal-600" />
            <span>{patient.department} &bull; Room #{patient.department === 'Cardiology' ? '204' : patient.department.includes('AYUSH') ? '301' : '102'}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Estimated wait time: ~8 minutes &bull; Status: Waiting for Doctor
          </p>
        </div>

        {/* Progress Pipeline Summary */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl max-w-xl mx-auto">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
            Intake Pipeline Status
          </span>
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-1.5 text-teal-700">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>History</span>
            </div>
            <span className="text-slate-300">&rarr;</span>
            <div className="flex items-center gap-1.5 text-teal-700">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>Documents</span>
            </div>
            <span className="text-slate-300">&rarr;</span>
            <div className="flex items-center gap-1.5 text-teal-700">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>Summary</span>
            </div>
            <span className="text-slate-300">&rarr;</span>
            <div className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>Doctor Review (Pending)</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            id="btn-view-my-summary"
            onClick={() => setShowSummaryModal(true)}
            className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>View My Summary</span>
          </button>

          <button
            type="button"
            id="btn-abdm-sync-modal"
            onClick={() => setShowAbdmModal(true)}
            className="w-full sm:w-auto px-6 py-3.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-teal-600" />
            <span>ABDM / FHIR Sync</span>
          </button>

          <button
            type="button"
            id="btn-return-home"
            onClick={onReturnHome}
            className="w-full sm:w-auto px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Kiosk Home</span>
          </button>
        </div>
      </div>

      {/* ABDM Modal */}
      <AbdmModal
        isOpen={showAbdmModal}
        onClose={() => setShowAbdmModal(false)}
        patient={patient}
      />

      {/* Summary View Modal */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[85vh] flex flex-col">
            <div className="bg-teal-700 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>Patient Intake Summary — #{patient.tokenNumber}</span>
              </h3>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="text-white hover:text-teal-200 text-lg font-bold"
              >
                &times;
              </button>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-line text-xs sm:text-sm text-slate-800 font-sans leading-relaxed">
              {patient.aiGeneratedSummary}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowSummaryModal(false)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
