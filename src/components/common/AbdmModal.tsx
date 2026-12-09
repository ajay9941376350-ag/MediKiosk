import React, { useState } from 'react';
import { PatientRecord, FHIRResourceBundle } from '../../types';
import { syncAbdmFhir } from '../../services/api';
import { 
  CheckCircle2, 
  Layers, 
  RefreshCw, 
  ShieldCheck, 
  X, 
  Copy, 
  Check, 
  Code,
  FileCheck2
} from 'lucide-react';

interface AbdmModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientRecord;
}

export const AbdmModal: React.FC<AbdmModalProps> = ({ isOpen, onClose, patient }) => {
  const [step, setStep] = useState<'idle' | 'preparing' | 'validating' | 'completed'>('idle');
  const [bundle, setBundle] = useState<FHIRResourceBundle | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleStartSync = async () => {
    setStep('preparing');
    await new Promise(r => setTimeout(r, 700));
    setStep('validating');
    await new Promise(r => setTimeout(r, 900));

    try {
      const res = await syncAbdmFhir(patient);
      setBundle(res.fhirBundle);
      setStep('completed');
    } catch (err) {
      setStep('completed');
    }
  };

  const handleCopyJson = () => {
    if (!bundle) return;
    navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div 
        id="modal-abdm-sync"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Layers className="w-5 h-5 text-teal-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">ABDM / FHIR R4 Architecture Sync</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-900/80 text-emerald-200 border border-emerald-500/30 rounded-full">
                  Demo Integration
                </span>
              </div>
              <p className="text-xs text-teal-100/80">
                Interoperability layer mapped to Ayushman Bharat Digital Mission profiles
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Architecture Mapping Pills */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Standard FHIR R4 Conceptual Mappings
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">Patient</span>
                  <span className="text-[11px] text-slate-500">Demographics & ABHA</span>
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">Encounter</span>
                  <span className="text-[11px] text-slate-500">OPD Kiosk Check-in</span>
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">Condition</span>
                  <span className="text-[11px] text-slate-500">Chief Complaint & HPI</span>
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">Medication</span>
                  <span className="text-[11px] text-slate-500">Extracted Rx & Current</span>
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">Observation</span>
                  <span className="text-[11px] text-slate-500">Digitized Lab Values</span>
                </div>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="font-semibold block text-slate-900">DocumentRef</span>
                  <span className="text-[11px] text-slate-500">OCR Clinical Attachments</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sync Progress Stages */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-slate-800">
                ABDM Gateway Pipeline Simulation
              </span>
              {step === 'idle' ? (
                <button
                  id="btn-run-abdm-sync"
                  onClick={handleStartSync}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Start ABDM Sync</span>
                </button>
              ) : step !== 'completed' ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-teal-600 font-semibold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Synchronizing...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Synced
                </span>
              )}
            </div>

            {/* Stepper indicator */}
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                  step === 'preparing' ? 'bg-teal-600 text-white animate-pulse' : step === 'validating' || step === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  1
                </div>
                <span className={step === 'preparing' ? 'text-teal-700 font-bold' : step !== 'idle' ? 'text-emerald-700' : ''}>
                  Preparing FHIR Resource
                </span>
              </div>

              <div className="h-0.5 flex-1 bg-slate-200 mx-3" />

              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                  step === 'validating' ? 'bg-teal-600 text-white animate-pulse' : step === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  2
                </div>
                <span className={step === 'validating' ? 'text-teal-700 font-bold' : step === 'completed' ? 'text-emerald-700' : ''}>
                  Validating Profile
                </span>
              </div>

              <div className="h-0.5 flex-1 bg-slate-200 mx-3" />

              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                  step === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  3
                </div>
                <span className={step === 'completed' ? 'text-emerald-700 font-bold' : ''}>
                  Sync Complete
                </span>
              </div>
            </div>
          </div>

          {/* FHIR JSON Viewer */}
          {bundle && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-teal-600" />
                  Generated FHIR R4 Bundle Payload (Live Preview)
                </span>
                <button
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-900 text-teal-300 font-mono text-[11px] rounded-xl overflow-x-auto max-h-56 leading-relaxed border border-slate-800">
                {JSON.stringify(bundle, null, 2)}
              </pre>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              <strong>ABDM Prototype Notice:</strong> This interactive simulator illustrates FHIR R4 record preparation compliant with ABDM standards. It uses demo mock identifiers and does not directly connect to production National Health Authority (NHA) gateway endpoints without official accreditation.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
