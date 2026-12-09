import React, { useState } from 'react';
import { LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/languages';
import { speakText, stopSpeaking } from '../../utils/speech';
import { 
  ShieldCheck, 
  Volume2, 
  VolumeX, 
  CheckSquare, 
  Square, 
  AlertCircle,
  FileCheck,
  Stethoscope
} from 'lucide-react';

interface StepConsentProps {
  language: LanguageCode;
  onConsentChange: (consented: boolean) => void;
  consented: boolean;
  onNext: () => void;
  onBack: () => void;
}

export const StepConsent: React.FC<StepConsentProps> = ({
  language,
  onConsentChange,
  consented,
  onNext,
  onBack,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const audioExplanation =
    language === 'hi'
      ? 'क्लीनिक (ClinIQ) आपकी मेडिकल हिस्ट्री और पिछली रिपोर्ट्स को डॉक्टर के लिए एक समरी तैयार करने के लिए कलेक्ट करेगा। यह सिस्टम कोई ऑटोनॉमस डायग्नोसिस नहीं करता है।'
      : 'ClinIQ will collect your medical history and previous medical documents to prepare a summary for your doctor. The system does not make an autonomous diagnosis.';

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speakText(audioExplanation, language, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
        {/* Header with emblem */}
        <div className="text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-display mb-2">
            Patient Consent & Ethical Safeguards
          </h2>
          <p className="text-sm text-slate-500">
            Please read or listen to the digital intake consent terms before proceeding.
          </p>
        </div>

        {/* Audio narration button for accessibility */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 block">
                Audio Assistance / Voice Explanation
              </span>
              <span className="text-xs text-slate-500">
                Recommended for elderly patients or low-literacy users
              </span>
            </div>
          </div>
          <button
            type="button"
            id="btn-play-consent-audio"
            onClick={handleToggleAudio}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              isPlayingAudio
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-xs'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4 animate-pulse" />
                <span>Stop Audio</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Listen in {language.toUpperCase()}</span>
              </>
            )}
          </button>
        </div>

        {/* Clear language explanation box */}
        <div className="bg-teal-50/70 border-2 border-teal-200 rounded-2xl p-6 space-y-3">
          <h3 className="font-extrabold text-teal-950 text-base flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-teal-700" />
            <span>Plain-Language Explanation:</span>
          </h3>
          <p className="text-slate-800 text-sm sm:text-base leading-relaxed">
            "{t.consentText}"
          </p>
        </div>

        {/* Ethical / Clinical Non-Diagnostic Guarantee */}
        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 flex items-start gap-3.5">
          <Stethoscope className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-blue-950 space-y-1">
            <strong className="font-bold block text-blue-900">
              Clinical Safety & Non-Diagnostic Guarantee:
            </strong>
            <p className="leading-relaxed">
              ClinIQ is an intake and document digitization assistant designed to assist your hospital visit. It does NOT make an autonomous diagnosis and does NOT prescribe medication. All information is reviewed and verified by your attending doctor during your physical consultation.
            </p>
          </div>
        </div>

        {/* Checkbox */}
        <div 
          onClick={() => onConsentChange(!consented)}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 ${
            consented 
              ? 'bg-teal-50 border-teal-600 shadow-xs' 
              : 'bg-white border-slate-300 hover:border-slate-400'
          }`}
        >
          <div className="mt-0.5">
            {consented ? (
              <CheckSquare className="w-6 h-6 text-teal-600" />
            ) : (
              <Square className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div>
            <label className="font-extrabold text-slate-900 text-sm sm:text-base cursor-pointer select-none">
              I understand and provide my informed consent to complete this clinical intake.
            </label>
            <p className="text-xs text-slate-500 mt-1 select-none">
              I understand that ClinIQ is a demonstration prototype for organizing history for my doctor.
            </p>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            &larr; Back to Demographics
          </button>

          <button
            type="button"
            id="btn-step-consent-continue"
            disabled={!consented}
            onClick={onNext}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-base shadow-md transition-all cursor-pointer ${
              consented
                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Continue to Language &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
