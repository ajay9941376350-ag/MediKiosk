import React from 'react';
import { AyushHistory, PrakritiType, AgniType, KoshthaType, ParikshaLevel } from '../../types';
import { Leaf, Sparkles, Check, Info, ArrowRight } from 'lucide-react';

interface StepAyushProps {
  ayushData?: AyushHistory;
  onChange: (data: AyushHistory) => void;
  onNext: () => void;
  onBack: () => void;
}

export const StepAyush: React.FC<StepAyushProps> = ({
  ayushData = {
    isAyushMode: true,
    prakriti: 'Pitta-Vata',
    vikriti: 'Pitta Vriddhi (Elevated Pitta)',
    agni: 'Vishamagni',
    koshtha: 'Madhyama',
    sara: 'Madhyama',
    samhanana: 'Madhyama',
    pramana: 'Madhyama',
    satmya: 'Madhyama',
    sattva: 'Pravara',
    aharaShakti: 'Madhyama',
    vyayamaShakti: 'Madhyama',
    aharaHabits: 'Irregular lunch times, high intake of spicy/sour foods (Katu/Amla)',
    viharaHabits: 'Late night awakening (Ratri Jagarana), screen exposure',
    nidana: 'Aharaja & Viharaja hetu provoking Pitta and Vata',
    sampraptiNotes: 'Mandagni leading to Ama formation and digestive distress',
  },
  onChange,
  onNext,
  onBack,
}) => {
  const prakritiOptions: PrakritiType[] = [
    'Vata',
    'Pitta',
    'Kapha',
    'Vata-Pitta',
    'Pitta-Kapha',
    'Vata-Kapha',
    'Tridoshaja',
  ];

  const agniOptions: { type: AgniType; desc: string }[] = [
    { type: 'Samagni', desc: 'Balanced regular digestive fire' },
    { type: 'Vishamagni', desc: 'Irregular, fluctuating appetite & digestion (Vata predominant)' },
    { type: 'Tikshnagni', desc: 'Intense hyperactive digestion, acid pyrosis (Pitta predominant)' },
    { type: 'Mandagni', desc: 'Sluggish, slow metabolic digestion, heaviness (Kapha predominant)' },
  ];

  const koshthaOptions: { type: KoshthaType; desc: string }[] = [
    { type: 'Mridu', desc: 'Soft bowel movements, easy evacuation with milk' },
    { type: 'Madhyama', desc: 'Regular moderate bowel habits' },
    { type: 'Krura', desc: 'Hard stools, sluggish or constipated elimination' },
  ];

  const levelOptions: ParikshaLevel[] = ['Pravara', 'Madhyama', 'Avara'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-800 to-emerald-900 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Leaf className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              National AYUSH Mission &bull; Ministry of Ayush Standards
            </span>
            <h2 className="text-2xl font-black font-display">
              AYUSH & Ayurvedic Clinical Assessment
            </h2>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed max-w-2xl">
          Standardized Dasha-vidha & Ashtavidha pariksha intake. Captures elemental constitution (Prakriti), digestive metabolic state (Agni), bowel propensity (Koshtha), and lifestyle factors (Ahara & Vihara).
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
        {/* Prakriti (Constitution) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <label className="text-sm font-bold text-slate-900 block">
                1. Deha Prakriti (Constitutional Archetype)
              </label>
              <span className="text-xs text-slate-500">
                Baseline psycho-somatic constitution according to Dosha dominance
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {prakritiOptions.map(p => {
              const isSelected = ayushData.prakriti === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange({ ...ayushData, prakriti: p })}
                  className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50/50'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Agni (Digestive Fire) */}
        <div>
          <label className="text-sm font-bold text-slate-900 block mb-1">
            2. Agni Pariksha (Digestive & Metabolic State)
          </label>
          <span className="text-xs text-slate-500 block mb-3">
            Assessment of appetite regularity, digestion speed, and abdominal comfort
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {agniOptions.map(item => {
              const isSelected = ayushData.agni === item.type;
              return (
                <div
                  key={item.type}
                  onClick={() => onChange({ ...ayushData, agni: item.type })}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-amber-600 bg-amber-600 text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-900 text-sm block">
                      {item.type}
                    </span>
                    <span className="text-xs text-slate-600 leading-snug">
                      {item.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Koshtha (Bowel Propensity) */}
        <div>
          <label className="text-sm font-bold text-slate-900 block mb-1">
            3. Koshtha Pariksha (Alimentary Bowel Propensity)
          </label>
          <span className="text-xs text-slate-500 block mb-3">
            Gastrointestinal motility and ease of bowel evacuation
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {koshthaOptions.map(item => {
              const isSelected = ayushData.koshtha === item.type;
              return (
                <div
                  key={item.type}
                  onClick={() => onChange({ ...ayushData, koshtha: item.type })}
                  className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="font-bold text-slate-900 text-sm block mb-1">
                    {item.type} Koshtha
                  </span>
                  <span className="text-xs text-slate-600">
                    {item.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dasha-vidha Pariksha Strengths */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Dasha-vidha Balavriddhi Indicators (Sattva & Physical Endurance)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Sattva (Mental Resilience)</label>
              <div className="grid grid-cols-3 gap-1">
                {levelOptions.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChange({ ...ayushData, sattva: lvl })}
                    className={`py-1.5 text-[11px] font-bold rounded-lg border cursor-pointer ${
                      ayushData.sattva === lvl ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Ahara Shakti (Food Digestion Capacity)</label>
              <div className="grid grid-cols-3 gap-1">
                {levelOptions.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChange({ ...ayushData, aharaShakti: lvl })}
                    className={`py-1.5 text-[11px] font-bold rounded-lg border cursor-pointer ${
                      ayushData.aharaShakti === lvl ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Vyayama Shakti (Physical Stamina)</label>
              <div className="grid grid-cols-3 gap-1">
                {levelOptions.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChange({ ...ayushData, vyayamaShakti: lvl })}
                    className={`py-1.5 text-[11px] font-bold rounded-lg border cursor-pointer ${
                      ayushData.vyayamaShakti === lvl ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ahara & Vihara Lifestyle Patterns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Ahara Habits (Dietary Pattern / Rasa Intake)
            </label>
            <textarea
              rows={3}
              value={ayushData.aharaHabits}
              onChange={e => onChange({ ...ayushData, aharaHabits: e.target.value })}
              placeholder="e.g. Excessive pungent/sour food, irregular eating times (Vishamashana)..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs focus:border-amber-500 outline-hidden"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Vihara Habits (Daily Routine / Dinacharya)
            </label>
            <textarea
              rows={3}
              value={ayushData.viharaHabits}
              onChange={e => onChange({ ...ayushData, viharaHabits: e.target.value })}
              placeholder="e.g. Ratri Jagarana (night sleep disturbances), sedentary daytime..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs focus:border-amber-500 outline-hidden"
            />
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            &larr; Back to Medical History
          </button>

          <button
            type="button"
            id="btn-step-ayush-continue"
            onClick={onNext}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Continue to Medical Documents</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
