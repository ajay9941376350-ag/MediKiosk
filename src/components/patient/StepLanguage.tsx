import React from 'react';
import { LanguageCode } from '../../types';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../../data/languages';
import { speakText } from '../../utils/speech';
import { Globe, Volume2, Check, ArrowRight } from 'lucide-react';

interface StepLanguageProps {
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onNext: () => void;
  onBack: () => void;
}

export const StepLanguage: React.FC<StepLanguageProps> = ({
  currentLanguage,
  onSelectLanguage,
  onNext,
  onBack,
}) => {
  const handleLanguageClick = (langCode: LanguageCode) => {
    onSelectLanguage(langCode);
    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
    if (langInfo?.greeting) {
      speakText(langInfo.greeting, langCode);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <Globe className="w-9 h-9" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-display mb-2">
            Select Your Preferred Language
          </h2>
          <p className="text-sm text-slate-500">
            Choose the language you feel most comfortable speaking or reading in.
          </p>
        </div>

        {/* Language Grid (8 languages with large touch buttons) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUPPORTED_LANGUAGES.map(lang => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                id={`btn-lang-${lang.code}`}
                type="button"
                onClick={() => handleLanguageClick(lang.code)}
                className={`p-5 rounded-2xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer relative group ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/70 shadow-md ring-2 ring-teal-500/20'
                    : 'border-slate-200 hover:border-teal-400 bg-white hover:bg-slate-50'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}

                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-teal-100 text-slate-800 group-hover:text-teal-800 flex items-center justify-center font-bold text-base mb-3 transition-colors">
                    {lang.flagOrIcon}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 font-display mb-1">
                    {lang.nativeName}
                  </div>
                  <div className="text-xs font-semibold text-slate-500">
                    {lang.name}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Sample Greeting</span>
                  <span className="text-teal-700 font-bold group-hover:scale-105 transition-transform flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Play</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected greeting banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
              Active Language Preview
            </span>
            <span className="text-base font-bold text-teal-800">
              "{TRANSLATIONS[currentLanguage]?.greeting || 'Hello'}! {TRANSLATIONS[currentLanguage]?.tagline || ''}"
            </span>
          </div>
          <button
            type="button"
            onClick={() => speakText(TRANSLATIONS[currentLanguage]?.greeting || '', currentLanguage)}
            className="p-2.5 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-teal-700 transition-colors"
            title="Hear greeting again"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Footer Navigation */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            &larr; Back to Consent
          </button>

          <button
            type="button"
            id="btn-step-lang-continue"
            onClick={onNext}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Continue to Medical History</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
