import React, { useState, useEffect } from 'react';
import { 
  PatientRecord, 
  ChiefComplaint, 
  LanguageCode, 
  PastCondition, 
  PastSurgery, 
  MedicationItem, 
  AllergyItem, 
  FamilyHistoryItem, 
  PersonalHistory, 
  ReviewOfSystems,
  RedFlagAlert
} from '../../types';
import { TRANSLATIONS } from '../../data/languages';
import { requestAiFollowup, checkRedFlags } from '../../services/api';
import { saveHistoryAnswerToDB, fetchHistoryAnswersFromDB } from '../../services/database';
import { speakText, createSpeechRecognizer } from '../../utils/speech';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  Send, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  Check, 
  Sparkles, 
  Heart, 
  Activity, 
  Pill, 
  ShieldAlert, 
  Users, 
  Coffee, 
  Stethoscope,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface StepHistoryProps {
  patient: PatientRecord;
  language: LanguageCode;
  onChange: (updated: Partial<PatientRecord>) => void;
  onTriggerRedFlag: (reason: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export const StepHistory: React.FC<StepHistoryProps> = ({
  patient,
  language,
  onChange,
  onTriggerRedFlag,
  onNext,
  onBack,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  // Active sub-tab inside StepHistory
  const [activeTab, setActiveTab] = useState<'complaint' | 'medical' | 'meds' | 'allergies' | 'lifestyle' | 'ros'>('complaint');

  // Chief complaint local state
  const complaint = patient.chiefComplaint;

  // AI Conversational Chat state
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'patient'; text: string }>>([
    {
      sender: 'ai',
      text: `Hello ${patient.demographics.name || 'there'}. I am your intake assistant. Please describe your primary problem or select from the common complaints below.`,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [touchOptions, setTouchOptions] = useState<string[]>([
    'Started today suddenly',
    'Mild discomfort',
    'Radiating to left arm',
    'Associated with sweating',
    'Worse with walking or stairs',
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);

  // Recover previous session answers if any from Supabase
  useEffect(() => {
    const recoverAnswers = async () => {
      if (!patient.id) return;
      try {
        const prior = await fetchHistoryAnswersFromDB(patient.id);
        if (prior && prior.length > 0) {
          const recovered: Array<{ sender: 'ai' | 'patient'; text: string }> = [
            {
              sender: 'ai',
              text: `Welcome back ${patient.demographics.name || ''}. Restoring your clinical interview progress:`,
            },
          ];
          prior.forEach(item => {
            recovered.push({ sender: 'ai', text: item.question });
            recovered.push({ sender: 'patient', text: item.answer });
          });
          setMessages(recovered);
        }
      } catch (e) {
        // Ignore fallback
      }
    };
    recoverAnswers();
  }, [patient.id]);

  // Common quick-pick complaints in Indian hospitals
  const commonComplaints = [
    { label: 'Chest Pain / Discomfort', category: 'cardio', highRisk: true },
    { label: 'High Fever & Chills', category: 'general', highRisk: false },
    { label: 'Shortness of Breath', category: 'respiratory', highRisk: true },
    { label: 'Persistent Cough', category: 'respiratory', highRisk: false },
    { label: 'Stomach Pain / Acidity', category: 'digestive', highRisk: false },
    { label: 'Severe Headache', category: 'neuro', highRisk: false },
    { label: 'Joint Pain & Swelling', category: 'ortho', highRisk: false },
    { label: 'Diabetic Foot Tingling', category: 'endocrine', highRisk: false },
    { label: 'Chronic Indigestion (Agni)', category: 'ayush', highRisk: false },
    { label: 'Dizziness or Fainting', category: 'cardio', highRisk: true },
  ];

  // Speech Recognition hook
  const [recognizer] = useState(() => createSpeechRecognizer(language));

  const handleToggleVoice = () => {
    if (isListening) {
      recognizer.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognizer.start(
        (transcript) => {
          setIsListening(false);
          handleSendMessage(transcript);
        },
        (err) => {
          setIsListening(false);
          // Demo fallback simulated voice prompt if mic is denied/unsupported
          const demoPrompts = [
            'I have tight chest pain that started 2 hours ago while climbing stairs',
            'I have had fever with shivering since yesterday evening',
            'Severe burning in my stomach after spicy meals',
          ];
          const chosen = demoPrompts[Math.floor(Math.random() * demoPrompts.length)];
          handleSendMessage(chosen);
        }
      );
    }
  };

  const handleSelectComplaintChip = async (item: { label: string; highRisk?: boolean }) => {
    const updatedComplaint: ChiefComplaint = {
      ...complaint,
      primaryComplaint: item.label,
      location: item.label.includes('Chest') ? 'Substernal / Left Chest' : item.label.includes('Stomach') ? 'Epigastric' : 'General',
    };
    onChange({ chiefComplaint: updatedComplaint });

    // Check red flag
    if (item.highRisk && item.label.includes('Chest')) {
      const redCheck = await checkRedFlags({
        complaint: item.label,
        symptoms: ['sweating', 'arm pain'],
        severity: complaint.severity,
      });
      if (redCheck.hasRedFlag) {
        onTriggerRedFlag(redCheck.reason);
      }
    }

    // Save answer to Supabase
    saveHistoryAnswerToDB(patient.id, 'What is your primary complaint?', item.label, 'touch', language).then(() => {
      setSavedIndicator(true);
      setTimeout(() => setSavedIndicator(false), 2500);
    });

    // Trigger AI follow-up
    setIsAiLoading(true);
    const followup = await requestAiFollowup({
      chiefComplaint: item.label,
      currentUtterance: `I am experiencing ${item.label}`,
      conversationHistory: messages,
      language,
    });
    setIsAiLoading(false);

    setMessages(prev => [
      ...prev,
      { sender: 'patient', text: `My complaint is: ${item.label}` },
      { sender: 'ai', text: followup.question },
    ]);
    setTouchOptions(followup.touchOptions);

    speakText(followup.question, language);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const newMessages = [...messages, { sender: 'patient' as const, text }];
    setMessages(newMessages);
    setInputText('');

    // Save answer to Supabase
    const lastAiQuestion = messages.filter(m => m.sender === 'ai').slice(-1)[0]?.text || complaint.primaryComplaint || 'Clinical interview query';
    saveHistoryAnswerToDB(patient.id, lastAiQuestion, text, textToSend ? 'voice' : 'text', language).then(() => {
      setSavedIndicator(true);
      setTimeout(() => setSavedIndicator(false), 2500);
    });

    // Check for red flags
    const redCheck = await checkRedFlags({
      complaint: complaint.primaryComplaint || text,
      symptoms: [text],
      severity: complaint.severity,
    });
    if (redCheck.hasRedFlag) {
      onTriggerRedFlag(redCheck.reason);
    }

    // AI followup query
    setIsAiLoading(true);
    const followup = await requestAiFollowup({
      chiefComplaint: complaint.primaryComplaint || text,
      currentUtterance: text,
      conversationHistory: newMessages,
      language,
    });
    setIsAiLoading(false);

    setMessages(prev => [...prev, { sender: 'ai', text: followup.question }]);
    setTouchOptions(followup.touchOptions);
    speakText(followup.question, language);

    // Save as associated symptom
    const currSymptoms = complaint.associatedSymptoms || [];
    if (!currSymptoms.includes(text)) {
      onChange({
        chiefComplaint: {
          ...complaint,
          associatedSymptoms: [...currSymptoms, text],
        },
      });
    }
  };

  // Helper for pain severity color
  const getSeverityColor = (val: number) => {
    if (val <= 3) return 'bg-emerald-500';
    if (val <= 6) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Subtabs for structured clinical sections */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex flex-wrap gap-1.5 overflow-x-auto flex-1">
          <button
            type="button"
            onClick={() => setActiveTab('complaint')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'complaint'
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Chief Complaint & AI Interview</span>
          </button>

        <button
          type="button"
          onClick={() => setActiveTab('medical')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'medical'
              ? 'bg-teal-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Past Medical & Surgeries ({patient.pastMedicalHistory.length + patient.pastSurgicalHistory.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('meds')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'meds'
              ? 'bg-teal-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Pill className="w-3.5 h-3.5" />
          <span>Current Medications ({patient.currentMedications.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('allergies')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'allergies'
              ? 'bg-teal-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Allergies ({patient.allergies.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lifestyle')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'lifestyle'
              ? 'bg-teal-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>Personal & Family History</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ros')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'ros'
              ? 'bg-teal-600 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>Review of Systems</span>
        </button>
      </div>

      {savedIndicator && (
        <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-3.5 py-2 rounded-xl shadow-2xs animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
          <span>Saved automatically</span>
        </div>
      )}
    </div>

      {/* ----------------- TAB 1: CHIEF COMPLAINT & CONVERSATIONAL INTERVIEW ----------------- */}
      {activeTab === 'complaint' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Complaint & Severity Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase tracking-wider block mb-1">
                  Primary Reason for Visit
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 font-display">
                  {t.chiefComplaint}
                </h3>
              </div>

              {/* Common Indian hospital complaints quick buttons */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-2">
                  Tap to Select Common Symptoms:
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonComplaints.map(item => {
                    const isSelected = complaint.primaryComplaint === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleSelectComplaintChip(item)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-teal-600 text-white shadow-xs'
                            : item.highRisk
                            ? 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {item.highRisk && <AlertTriangle className="w-3 h-3 text-red-500" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom input */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Or Type Primary Complaint:
                </label>
                <input
                  type="text"
                  value={complaint.primaryComplaint}
                  onChange={e => onChange({ chiefComplaint: { ...complaint, primaryComplaint: e.target.value } })}
                  placeholder="e.g. Chest pain radiating to shoulder..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
                />
              </div>

              {/* Duration & Character */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    {t.duration}
                  </label>
                  <input
                    type="text"
                    value={complaint.duration}
                    onChange={e => onChange({ chiefComplaint: { ...complaint, duration: e.target.value } })}
                    placeholder="e.g. 2 days, 3 weeks"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-teal-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Character / Feeling
                  </label>
                  <input
                    type="text"
                    value={complaint.painCharacter}
                    onChange={e => onChange({ chiefComplaint: { ...complaint, painCharacter: e.target.value } })}
                    placeholder="e.g. Heavy, Burning, Throbbing"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-teal-500 outline-hidden"
                  />
                </div>
              </div>

              {/* Severity Rating Slider (1 to 10 with high-contrast indicator) */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">
                    {t.severity} (Pain / Discomfort Scale)
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-white text-xs font-extrabold ${getSeverityColor(complaint.severity)}`}>
                    {complaint.severity} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={complaint.severity}
                  onChange={e => onChange({ chiefComplaint: { ...complaint, severity: parseInt(e.target.value) } })}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1.5">
                  <span>1 (Mild)</span>
                  <span>5 (Moderate)</span>
                  <span className="text-red-500">10 (Severe / Emergency)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: AI Conversational Engine (Voice + Touch Adaptive) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col h-full min-h-[460px]">
              {/* Chat Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Interactive Clinical Intake Interview
                    </h4>
                    <span className="text-xs text-slate-500">
                      Adaptive question flow &bull; Voice & Touch enabled
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(messages[messages.length - 1]?.text || '', language)}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  title="Speak last question"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages Log */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3 max-h-72">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'patient'
                          ? 'bg-teal-600 text-white rounded-br-xs shadow-xs'
                          : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200'
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70">
                        {msg.sender === 'patient' ? patient.demographics.name || 'Patient' : 'ClinIQ AI Assistant'}
                      </span>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="p-3 bg-slate-100 rounded-2xl border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teal-600 animate-spin" />
                      <span>Formulating next clinical question...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Touch Answer Chips (For elderly/low-literacy tap input) */}
              <div className="pt-2 pb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Touch-Selectable Quick Answers:
                </span>
                <div className="flex flex-wrap gap-2">
                  {touchOptions.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSendMessage(opt)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-all cursor-pointer active:scale-95"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input bar with Voice & Send */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  id="btn-voice-mic"
                  onClick={handleToggleVoice}
                  className={`p-3.5 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    isListening
                      ? 'bg-red-600 text-white animate-pulse shadow-md'
                      : 'bg-teal-100 hover:bg-teal-200 text-teal-800'
                  }`}
                  title={isListening ? 'Stop Recording' : 'Speak Your Answer (Voice Mode)'}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  placeholder={isListening ? 'Listening to voice...' : 'Type or tap an answer chip above...'}
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
                />

                <button
                  type="button"
                  id="btn-send-message"
                  onClick={() => handleSendMessage()}
                  className="p-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB 2: PAST MEDICAL & SURGICAL HISTORY ----------------- */}
      {activeTab === 'medical' && (
        <div className="space-y-6">
          {/* Chronic Conditions */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  Past Medical History (Chronic Illnesses)
                </h4>
                <p className="text-xs text-slate-500">
                  Select existing conditions or add custom diagnoses
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const cond = prompt('Enter condition name (e.g. Hypothyroidism):');
                  if (cond) {
                    onChange({
                      pastMedicalHistory: [
                        ...patient.pastMedicalHistory,
                        { condition: cond, durationYears: 1, isControlled: true },
                      ],
                    });
                  }
                }}
                className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Condition</span>
              </button>
            </div>

            {/* Quick-toggles for top Indian chronic conditions */}
            <div className="flex flex-wrap gap-2">
              {['Type 2 Diabetes', 'Hypertension', 'Ischemic Heart Disease', 'Asthma / COPD', 'Hypothyroidism', 'Chronic Kidney Disease'].map(condName => {
                const exists = patient.pastMedicalHistory.some(c => c.condition === condName);
                return (
                  <button
                    key={condName}
                    type="button"
                    onClick={() => {
                      if (exists) {
                        onChange({
                          pastMedicalHistory: patient.pastMedicalHistory.filter(c => c.condition !== condName),
                        });
                      } else {
                        onChange({
                          pastMedicalHistory: [
                            ...patient.pastMedicalHistory,
                            { condition: condName, durationYears: 3, isControlled: true },
                          ],
                        });
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      exists
                        ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {exists && <Check className="w-3 h-3 stroke-[3]" />}
                    <span>{condName}</span>
                  </button>
                );
              })}
            </div>

            {/* List of active conditions */}
            {patient.pastMedicalHistory.length > 0 && (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden mt-4">
                {patient.pastMedicalHistory.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 text-sm block">{item.condition}</span>
                      <span className="text-slate-500">Duration: {item.durationYears || 1} years &bull; {item.isControlled ? 'Controlled' : 'Uncontrolled'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...patient.pastMedicalHistory];
                        updated.splice(idx, 1);
                        onChange({ pastMedicalHistory: updated });
                      }}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Surgical History */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  Past Surgical History
                </h4>
                <p className="text-xs text-slate-500">
                  Previous operations, interventions, or hospital stays
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const proc = prompt('Enter surgery name (e.g. Appendectomy, Angioplasty):');
                  if (proc) {
                    onChange({
                      pastSurgicalHistory: [
                        ...patient.pastSurgicalHistory,
                        { procedure: proc, year: '2022', hospital: 'District Hospital' },
                      ],
                    });
                  }
                }}
                className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Surgery</span>
              </button>
            </div>

            {patient.pastSurgicalHistory.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No past surgeries recorded.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {patient.pastSurgicalHistory.map((surg, i) => (
                  <div key={i} className="p-3 bg-white flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 text-sm block">{surg.procedure}</span>
                      <span className="text-slate-500">Year: {surg.year} &bull; Hospital: {surg.hospital || 'Hospital'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...patient.pastSurgicalHistory];
                        updated.splice(i, 1);
                        onChange({ pastSurgicalHistory: updated });
                      }}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- TAB 3: CURRENT MEDICATIONS ----------------- */}
      {activeTab === 'meds' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                Current Medications
              </h4>
              <p className="text-xs text-slate-500">
                Prescriptions or regular over-the-counter medicines you currently take
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const med = prompt('Medicine Name (e.g. Metformin 500mg):');
                if (med) {
                  onChange({
                    currentMedications: [
                      ...patient.currentMedications,
                      { medicineName: med, dosage: '500 mg', frequency: 'Twice daily', startDate: '2023-01-01' },
                    ],
                  });
                }
              }}
              className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Medication</span>
            </button>
          </div>

          {/* Quick presets for common cardiac & diabetic meds */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <span className="text-xs font-bold text-slate-600 block mb-2">
              Common Indian OPD Prescriptions (Tap to add):
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Metformin', dose: '500 mg', freq: 'Twice daily with meals' },
                { name: 'Telmisartan', dose: '40 mg', freq: 'Once daily morning' },
                { name: 'Atorvastatin', dose: '20 mg', freq: 'Once daily at bedtime' },
                { name: 'Amlodipine', dose: '5 mg', freq: 'Once daily' },
                { name: 'Pantoprazole', dose: '40 mg', freq: 'Before breakfast' },
                { name: 'Aspirin (Ecosprin)', dose: '75 mg', freq: 'Once daily post-lunch' },
              ].map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onChange({
                      currentMedications: [
                        ...patient.currentMedications,
                        { medicineName: preset.name, dosage: preset.dose, frequency: preset.freq },
                      ],
                    });
                  }}
                  className="px-2.5 py-1.5 bg-white hover:bg-teal-50 hover:text-teal-800 border border-slate-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  + {preset.name} {preset.dose}
                </button>
              ))}
            </div>
          </div>

          {/* List of Medications */}
          {patient.currentMedications.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No current medications listed.</p>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
              {patient.currentMedications.map((med, idx) => (
                <div key={idx} className="p-3.5 bg-white flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 text-sm block">{med.medicineName}</span>
                    <span className="text-slate-500">Dosage: {med.dosage} &bull; Frequency: {med.frequency}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...patient.currentMedications];
                      updated.splice(idx, 1);
                      onChange({ currentMedications: updated });
                    }}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ----------------- TAB 4: ALLERGIES ----------------- */}
      {activeTab === 'allergies' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                Allergies & Adverse Reactions
              </h4>
              <p className="text-xs text-slate-500">
                Critical for physician prescription safety (Penicillin, Sulfa, NSAIDs, etc.)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const allergen = prompt('Enter allergen (e.g. Penicillin, Peanuts):');
                if (allergen) {
                  onChange({
                    allergies: [
                      ...patient.allergies,
                      { allergen, allergyType: 'Drug', reaction: 'Skin rash / Hives', severity: 'Severe' },
                    ],
                  });
                }
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-xl text-xs font-bold border border-red-200 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Allergy</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Penicillin', 'Sulfa Drugs', 'Aspirin / NSAIDs', 'Contrast Dye', 'Peanuts / Nuts', 'Egg Protein'].map(al => (
              <button
                key={al}
                type="button"
                onClick={() => {
                  onChange({
                    allergies: [
                      ...patient.allergies,
                      { allergen: al, allergyType: 'Drug', reaction: 'Urticaria / Rash', severity: 'Moderate' },
                    ],
                  });
                }}
                className="px-2.5 py-1.5 bg-slate-50 hover:bg-red-50 hover:text-red-700 border border-slate-200 rounded-lg text-xs font-medium cursor-pointer"
              >
                + {al}
              </button>
            ))}
          </div>

          {patient.allergies.length === 0 ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>No known drug or food allergies currently documented.</span>
            </div>
          ) : (
            <div className="border border-red-200 rounded-2xl overflow-hidden divide-y divide-red-100 bg-red-50/30">
              {patient.allergies.map((all, i) => (
                <div key={i} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-red-950 text-sm block">{all.allergen} ({all.allergyType})</span>
                    <span className="text-red-800">Reaction: {all.reaction} &bull; Severity: {all.severity}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...patient.allergies];
                      updated.splice(i, 1);
                      onChange({ allergies: updated });
                    }}
                    className="text-red-600 hover:text-red-800 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ----------------- TAB 5: PERSONAL & FAMILY HISTORY ----------------- */}
      {activeTab === 'lifestyle' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Habits */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h4 className="text-lg font-bold text-slate-900">
              Personal & Lifestyle Profile
            </h4>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Dietary Habit</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Vegetarian', 'Non-Vegetarian', 'Vegan'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onChange({ personalHistory: { ...patient.personalHistory, diet: d } })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                      patient.personalHistory.diet === d
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Sleep (Hours/Day)</label>
                <input
                  type="number"
                  value={patient.personalHistory.sleepHours}
                  onChange={e => onChange({ personalHistory: { ...patient.personalHistory, sleepHours: parseInt(e.target.value) || 7 } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Occupation</label>
                <input
                  type="text"
                  value={patient.personalHistory.occupation}
                  onChange={e => onChange({ personalHistory: { ...patient.personalHistory, occupation: e.target.value } })}
                  placeholder="e.g. IT Engineer, Farmer"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Habits & Tobacco/Alcohol</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 p-2 border border-slate-200 rounded-xl">
                  <input
                    type="checkbox"
                    checked={patient.personalHistory.smoking}
                    onChange={e => onChange({ personalHistory: { ...patient.personalHistory, smoking: e.target.checked } })}
                  />
                  <span>Tobacco / Smoking</span>
                </label>
                <label className="flex items-center gap-2 p-2 border border-slate-200 rounded-xl">
                  <input
                    type="checkbox"
                    checked={patient.personalHistory.alcohol}
                    onChange={e => onChange({ personalHistory: { ...patient.personalHistory, alcohol: e.target.checked } })}
                  />
                  <span>Alcohol Intake</span>
                </label>
              </div>
            </div>
          </div>

          {/* Family History */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-bold text-slate-900">Family History</h4>
              <button
                type="button"
                onClick={() => {
                  const cond = prompt('Condition (e.g. Diabetes, Early CAD):');
                  if (cond) {
                    onChange({
                      familyHistory: [
                        ...patient.familyHistory,
                        { relation: 'Father', condition: cond },
                      ],
                    });
                  }
                }}
                className="px-3 py-1 bg-teal-50 text-teal-800 rounded-xl text-xs font-bold border border-teal-200"
              >
                + Add Member
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Father: Diabetes', 'Mother: Hypertension', 'Father: Heart Attack < 55Y', 'Sibling: Asthma'].map((fItem, i) => {
                const [rel, cond] = fItem.split(': ');
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      onChange({
                        familyHistory: [...patient.familyHistory, { relation: rel, condition: cond }],
                      });
                    }}
                    className="px-2.5 py-1.5 bg-slate-50 hover:bg-teal-50 border border-slate-200 rounded-lg text-xs cursor-pointer"
                  >
                    + {fItem}
                  </button>
                );
              })}
            </div>

            {patient.familyHistory.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No significant hereditary conditions noted.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                {patient.familyHistory.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{item.relation}</span>: {item.condition}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...patient.familyHistory];
                        updated.splice(idx, 1);
                        onChange({ familyHistory: updated });
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- TAB 6: REVIEW OF SYSTEMS (ROS) ----------------- */}
      {activeTab === 'ros' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h4 className="text-lg font-bold text-slate-900">
              Review of Systems (ROS Triage)
            </h4>
            <p className="text-xs text-slate-500">
              Systematic screen across major physiological organ domains
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: 'cardiovascular', label: 'Cardiovascular', sub: 'Palpitations, chest pain, ankle swelling' },
              { key: 'respiratory', label: 'Respiratory', sub: 'Wheezing, cough, breathlessness' },
              { key: 'gastrointestinal', label: 'Gastrointestinal', sub: 'Nausea, heartburn, loose motions' },
              { key: 'neurological', label: 'Neurological', sub: 'Headache, numbness, tingling' },
              { key: 'musculoskeletal', label: 'Musculoskeletal', sub: 'Joint stiffness, back pain' },
              { key: 'integumentary', label: 'Skin & Integument', sub: 'Rashes, itching, lesions' },
            ].map(sys => {
              const val = (patient.reviewOfSystems as any)[sys.key] || 'Negative';
              return (
                <div key={sys.key} className="p-3.5 border border-slate-200 rounded-2xl bg-slate-50/50">
                  <div className="font-bold text-slate-900 text-xs mb-0.5">{sys.label}</div>
                  <div className="text-[11px] text-slate-500 mb-2">{sys.sub}</div>
                  <div className="flex gap-2">
                    {['Negative', 'Positive'].map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          onChange({
                            reviewOfSystems: {
                              ...patient.reviewOfSystems,
                              [sys.key]: st,
                            },
                          });
                        }}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          val === st
                            ? st === 'Positive'
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-teal-600 text-white border-teal-600'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
        >
          &larr; Back to Language
        </button>

        <button
          type="button"
          id="btn-step-history-continue"
          onClick={onNext}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
        >
          Continue to {patient.department.includes('AYUSH') ? 'AYUSH Assessment' : 'Medical Documents'} &rarr;
        </button>
      </div>
    </div>
  );
};
