import React from 'react';
import { AlertOctagon, PhoneCall, CheckCircle2, UserCheck } from 'lucide-react';

interface RedFlagModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  onStaffNotified?: () => void;
}

export const RedFlagModal: React.FC<RedFlagModalProps> = ({
  isOpen,
  onClose,
  reason = 'Possible acute symptoms detected requiring prompt medical attention.',
  onStaffNotified,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div 
        id="modal-red-flag"
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border-2 border-red-500 overflow-hidden"
      >
        {/* Urgent header */}
        <div className="bg-red-600 px-6 py-5 text-white flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <AlertOctagon className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <span className="inline-block px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-red-800 text-white rounded-full mb-1">
              Safety Warning Layer
            </span>
            <h3 className="text-xl font-extrabold tracking-tight">
              Possible urgent symptoms detected.
            </h3>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-950 text-sm leading-relaxed">
            <p className="font-semibold mb-1">Notice to Patient & Attendant:</p>
            <p className="text-red-900">
              "Your responses may indicate symptoms that require prompt medical attention. Please wait for hospital staff assistance."
            </p>
          </div>

          {reason && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700">
              <span className="font-semibold text-slate-900 block mb-0.5">Clinical Trigger Note:</span>
              <p className="font-mono">{reason}</p>
            </div>
          )}

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-amber-700 shrink-0" />
            <p className="text-xs text-amber-900">
              <strong className="font-semibold">Simulated Triage Alert Active:</strong> OPD Triage desk and attending physician have been flagged with high priority.
            </p>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              id="btn-call-attendant"
              onClick={() => {
                if (onStaffNotified) onStaffNotified();
                alert('Triage nurse alert bell triggered at OPD Nursing Station (Station #1). Staff dispatched.');
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Kiosk Attendant</span>
            </button>

            <button
              id="btn-redflag-continue"
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-slate-600" />
              <span>Continue Intake</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
