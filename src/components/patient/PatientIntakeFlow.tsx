import React, { useState } from 'react';
import { 
  PatientRecord, 
  LanguageCode, 
  IntakeStep, 
  PatientDemographics, 
  ChiefComplaint 
} from '../../types';
import { StepIdentify } from './StepIdentify';
import { StepConsent } from './StepConsent';
import { StepLanguage } from './StepLanguage';
import { StepHistory } from './StepHistory';
import { StepAyush } from './StepAyush';
import { StepDocuments } from './StepDocuments';
import { StepTimeline } from './StepTimeline';
import { StepReviewSummary } from './StepReviewSummary';
import { StepComplete } from './StepComplete';
import { RedFlagModal } from '../common/RedFlagModal';
import { updatePatientIntake, createPatient } from '../../services/api';
import { 
  Check, 
  ShieldAlert, 
  AlertTriangle,
  Sparkles
} from 'lucide-react';

interface PatientIntakeFlowProps {
  initialPatient?: PatientRecord | null;
  initialStep?: IntakeStep;
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onIntakeCompleted: (record: PatientRecord) => void;
  onReturnHome: () => void;
}

export const PatientIntakeFlow: React.FC<PatientIntakeFlowProps> = ({
  initialPatient,
  initialStep = 'identify',
  currentLanguage,
  onSelectLanguage,
  onIntakeCompleted,
  onReturnHome,
}) => {
  // Main step state
  const [currentStep, setCurrentStep] = useState<IntakeStep>(initialStep);

  // Working patient record
  const [patient, setPatient] = useState<PatientRecord>(() => {
    if (initialPatient) return JSON.parse(JSON.stringify(initialPatient));
    return {
      id: `pat-${Date.now()}`,
      tokenNumber: `K-${Math.floor(100 + Math.random() * 899)}`,
      status: 'Waiting',
      department: 'General Medicine',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      preferredLanguage: currentLanguage,
      demographics: {
        name: '',
        age: 0,
        gender: 'Male',
        phone: '',
        address: '',
        abhaDemoId: '',
        patientId: `MED-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        isExistingPatient: false,
        department: 'General Medicine',
      },
      consentGiven: false,
      chiefComplaint: {
        primaryComplaint: '',
        duration: '2 days',
        severity: 5,
        location: '',
        painCharacter: '',
        associatedSymptoms: [],
      },
      pastMedicalHistory: [],
      pastSurgicalHistory: [],
      currentMedications: [],
      allergies: [],
      familyHistory: [],
      personalHistory: {
        diet: 'Vegetarian',
        smoking: false,
        alcohol: false,
        sleepHours: 7,
        sleepQuality: 'Normal',
        occupation: '',
      },
      reviewOfSystems: {
        constitutional: 'Negative',
        cardiovascular: 'Negative',
        respiratory: 'Negative',
        gastrointestinal: 'Negative',
        neurological: 'Negative',
        musculoskeletal: 'Negative',
        integumentary: 'Negative',
      },
      documents: [],
      timeline: [
        {
          id: 'ev-today',
          date: new Date().toISOString().split('T')[0],
          title: 'OPD Smart Kiosk Intake Check-in',
          category: 'Consultation',
          summary: 'Patient initialized automated clinical intake questionnaire and document digitization.',
        },
      ],
      alerts: [],
    };
  });

  // Red Flag Alert state
  const [redFlagModalOpen, setRedFlagModalOpen] = useState(false);
  const [redFlagReason, setRedFlagReason] = useState('');

  // Step definitions
  const steps: { id: IntakeStep; label: string }[] = [
    { id: 'identify', label: '1. Identify' },
    { id: 'consent', label: '2. Consent' },
    { id: 'language', label: '3. Language' },
    { id: 'history', label: '4. History' },
    ...(patient.department.includes('AYUSH') ? [{ id: 'ayush' as IntakeStep, label: '5. AYUSH' }] : []),
    { id: 'documents', label: '5. Documents' },
    { id: 'timeline', label: '6. Timeline' },
    { id: 'review', label: '7. Review' },
    { id: 'complete', label: '8. Complete' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  const handleUpdatePatient = (updated: Partial<PatientRecord>) => {
    setPatient(prev => ({
      ...prev,
      ...updated,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleTriggerRedFlag = (reason: string) => {
    setRedFlagReason(reason);
    setRedFlagModalOpen(true);
    // Add alert to patient record
    const newAlert = {
      id: `alert-${Date.now()}`,
      priority: 'Urgent' as const,
      description: reason,
      detectedAt: new Date().toISOString(),
      status: 'Active' as const,
    };
    handleUpdatePatient({
      status: 'Urgent',
      alerts: [...(patient.alerts || []), newAlert],
    });
  };

  const handleFinalSubmit = async () => {
    try {
      const saved = await updatePatientIntake(patient.id, {
        ...patient,
        status: patient.alerts.some(a => a.priority === 'Urgent') ? 'Urgent' : 'History Completed',
      });
      onIntakeCompleted(saved);
      setCurrentStep('complete');
    } catch (e) {
      console.warn('Final submit fallback:', e);
      setCurrentStep('complete');
    }
  };

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Stepper Progress Bar */}
      {currentStep !== 'complete' && (
        <div className="mb-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs">
            <div className="flex items-center justify-between gap-1 overflow-x-auto">
              {steps.map((step, idx) => {
                const isCurrent = step.id === currentStep;
                const isPassed = currentStepIndex > idx;
                return (
                  <button
                    key={step.id}
                    disabled={!isPassed && !isCurrent}
                    onClick={() => isPassed && setCurrentStep(step.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      isCurrent
                        ? 'bg-teal-600 text-white shadow-xs'
                        : isPassed
                        ? 'text-teal-700 hover:bg-teal-50 cursor-pointer'
                        : 'text-slate-400 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-extrabold ${
                      isCurrent ? 'bg-white text-teal-800' : isPassed ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {isPassed ? <Check className="w-3 h-3 stroke-[3]" /> : idx + 1}
                    </span>
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Step Renderers */}
      {currentStep === 'identify' && (
        <StepIdentify
          data={patient.demographics}
          onChange={(updated) => {
            handleUpdatePatient({
              demographics: { ...patient.demographics, ...updated },
              department: updated.department || patient.department,
            });
          }}
          onNext={() => setCurrentStep('consent')}
        />
      )}

      {currentStep === 'consent' && (
        <StepConsent
          language={currentLanguage}
          consented={patient.consentGiven}
          onConsentChange={(c) => handleUpdatePatient({ consentGiven: c })}
          onNext={() => setCurrentStep('language')}
          onBack={() => setCurrentStep('identify')}
        />
      )}

      {currentStep === 'language' && (
        <StepLanguage
          currentLanguage={currentLanguage}
          onSelectLanguage={(lang) => {
            onSelectLanguage(lang);
            handleUpdatePatient({ preferredLanguage: lang });
          }}
          onNext={() => setCurrentStep('history')}
          onBack={() => setCurrentStep('consent')}
        />
      )}

      {currentStep === 'history' && (
        <StepHistory
          patient={patient}
          language={currentLanguage}
          onChange={handleUpdatePatient}
          onTriggerRedFlag={handleTriggerRedFlag}
          onNext={() => {
            if (patient.department.includes('AYUSH')) {
              setCurrentStep('ayush');
            } else {
              setCurrentStep('documents');
            }
          }}
          onBack={() => setCurrentStep('language')}
        />
      )}

      {currentStep === 'ayush' && (
        <StepAyush
          ayushData={patient.ayushHistory}
          onChange={(ayush) => handleUpdatePatient({ ayushHistory: ayush })}
          onNext={() => setCurrentStep('documents')}
          onBack={() => setCurrentStep('history')}
        />
      )}

      {currentStep === 'documents' && (
        <StepDocuments
          documents={patient.documents}
          patientId={patient.id}
          onChange={(docs) => handleUpdatePatient({ documents: docs })}
          onNext={() => setCurrentStep('timeline')}
          onBack={() => setCurrentStep(patient.department.includes('AYUSH') ? 'ayush' : 'history')}
        />
      )}

      {currentStep === 'timeline' && (
        <StepTimeline
          timeline={patient.timeline}
          onAddEvent={(ev) => handleUpdatePatient({ timeline: [ev, ...patient.timeline] })}
          onNext={() => setCurrentStep('review')}
          onBack={() => setCurrentStep('documents')}
        />
      )}

      {currentStep === 'review' && (
        <StepReviewSummary
          patient={patient}
          onUpdatePatient={handleUpdatePatient}
          onConfirm={handleFinalSubmit}
          onBack={() => setCurrentStep('timeline')}
        />
      )}

      {currentStep === 'complete' && (
        <StepComplete
          patient={patient}
          onReturnHome={onReturnHome}
        />
      )}

      {/* Urgent Red Flag Alert Modal */}
      <RedFlagModal
        isOpen={redFlagModalOpen}
        onClose={() => setRedFlagModalOpen(false)}
        reason={redFlagReason}
        onStaffNotified={() => {
          handleUpdatePatient({ status: 'Urgent' });
        }}
      />
    </div>
  );
};
