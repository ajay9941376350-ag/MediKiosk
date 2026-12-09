import React, { useState, useEffect } from 'react';
import { UserRole, LanguageCode, PatientRecord, AuthSession, IntakeStep } from './types';
import { Navbar } from './components/common/Navbar';
import { LandingPage } from './components/landing/LandingPage';
import { PatientDashboard } from './components/patient/PatientDashboard';
import { PatientIntakeFlow } from './components/patient/PatientIntakeFlow';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';
import { SupabaseStatusModal } from './components/common/SupabaseStatusModal';
import { AccessibilityModal } from './components/common/AccessibilityModal';
import { AbdmModal } from './components/common/AbdmModal';
import { RedFlagModal } from './components/common/RedFlagModal';
import { fetchPatients, fetchPatientById } from './services/api';
import { getCurrentSession, getStoredSessionSync, logout } from './services/auth';
import { INITIAL_PATIENTS } from './data/mockData';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('landing');
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>('en');
  const [demoPatient, setDemoPatient] = useState<PatientRecord | null>(null);
  const [patientSubView, setPatientSubView] = useState<'dashboard' | 'wizard'>('wizard');
  const [patientWizardStep, setPatientWizardStep] = useState<IntakeStep>('identify');
  const [urgentAlertCount, setUrgentAlertCount] = useState<number>(1);
  
  // Modals
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalDefaultTab, setAuthModalDefaultTab] = useState<'patient' | 'doctor' | 'admin'>('patient');
  const [supabaseModalOpen, setSupabaseModalOpen] = useState<boolean>(false);
  const [accessibilityModalOpen, setAccessibilityModalOpen] = useState<boolean>(false);
  const [abdmModalOpen, setAbdmModalOpen] = useState<boolean>(false);
  const [redFlagModalOpen, setRedFlagModalOpen] = useState<boolean>(false);
  const [redFlagReason, setRedFlagReason] = useState<string>('Acute severe chest pressure radiating to left arm with diaphoresis.');
  
  const [activeSession, setActiveSession] = useState<AuthSession | null>(() => getStoredSessionSync());

  // Check alert counts periodically
  useEffect(() => {
    const checkAlerts = async () => {
      try {
        const patients = await fetchPatients();
        const urgents = patients.filter(
          p => p.status === 'Urgent' || (p.alerts && p.alerts.length > 0)
        ).length;
        setUrgentAlertCount(urgents);
      } catch (e) {
        // Ignore fallback
      }
    };
    checkAlerts();
    const interval = setInterval(checkAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectDemoPatient = (patient: PatientRecord) => {
    setDemoPatient(patient);
    if (patient.preferredLanguage) {
      setCurrentLanguage(patient.preferredLanguage);
    }
    setPatientSubView('dashboard');
    setCurrentRole('patient');
  };

  const handleResetDemoData = () => {
    try {
      localStorage.removeItem('medikiosk_patients');
      localStorage.removeItem('medikiosk_active_patient_draft');
      localStorage.removeItem('medikiosk_audit_logs');
      localStorage.removeItem('medikiosk_analytics_events');
      setDemoPatient(null);
      fetchPatients().catch(() => {});
    } catch (e) {
      console.warn('Error resetting demo records:', e);
    }
  };

  const handleLoginSuccess = (role: UserRole, patient?: PatientRecord) => {
    const session = getCurrentSession();
    setActiveSession(session);
    if (role === 'patient' && patient) {
      setDemoPatient(patient);
      if (patient.preferredLanguage) {
        setCurrentLanguage(patient.preferredLanguage);
      }
      setPatientSubView('dashboard');
      setCurrentRole('patient');
    } else {
      setCurrentRole(role);
    }
  };

  const handleLogout = () => {
    logout();
    setActiveSession(null);
    setDemoPatient(null);
    setCurrentRole('landing');
    setPatientSubView('wizard');
  };

  const handleOpenAuthForRole = (role: 'patient' | 'doctor' | 'admin') => {
    setAuthModalDefaultTab(role);
    setAuthModalOpen(true);
  };

  const reloadCurrentPatient = async () => {
    if (demoPatient?.id) {
      const refreshed = await fetchPatientById(demoPatient.id);
      if (refreshed) setDemoPatient(refreshed);
    }
  };

  // Active patient for ABDM modal preview (fallback to first demo patient)
  const patientForAbdm = demoPatient || INITIAL_PATIENTS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Top Universal Hospital Bar & Role Navigation */}
      <Navbar
        currentRole={currentRole}
        onSelectRole={(role) => {
          if (role === 'landing') {
            setCurrentRole('landing');
          } else if (role === 'patient') {
            if (demoPatient) {
              setPatientSubView('dashboard');
            } else {
              setPatientSubView('wizard');
              setPatientWizardStep('identify');
            }
            setCurrentRole('patient');
          } else {
            setCurrentRole(role);
          }
        }}
        currentLanguage={currentLanguage}
        onSelectLanguage={setCurrentLanguage}
        urgentAlertCount={urgentAlertCount}
        activeSession={activeSession}
        onOpenAuth={() => handleOpenAuthForRole('patient')}
        onOpenSupabaseStatus={() => setSupabaseModalOpen(true)}
        onOpenAccessibility={() => setAccessibilityModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Views */}
      <main className="flex-1">
        {currentRole === 'landing' && (
          <LandingPage
            onSelectRole={(role) => {
              if (role === 'patient') {
                setPatientSubView('wizard');
                setPatientWizardStep('identify');
              }
              setCurrentRole(role);
            }}
            language={currentLanguage}
            onSelectDemoPatient={handleSelectDemoPatient}
            onOpenVoiceTouchDemo={() => {
              setDemoPatient(null);
              setPatientWizardStep('history');
              setPatientSubView('wizard');
              setCurrentRole('patient');
            }}
            onOpenAyushDemo={() => {
              const ayushPatient = INITIAL_PATIENTS.find(p => p.ayushHistory?.isAyushMode) || INITIAL_PATIENTS[1];
              handleSelectDemoPatient(ayushPatient);
            }}
            onOpenRedFlagDemo={() => {
              setRedFlagReason('Severe acute retrosternal pressure radiating to left jaw & diaphoresis (Cardiac Safety Protocol).');
              setRedFlagModalOpen(true);
            }}
            onOpenOcrDemo={() => {
              setDemoPatient(null);
              setPatientWizardStep('documents');
              setPatientSubView('wizard');
              setCurrentRole('patient');
            }}
            onOpenLanguageSelector={() => {
              const btn = document.getElementById('btn-lang-selector');
              if (btn) btn.click();
            }}
            onOpenAbdmDemo={() => setAbdmModalOpen(true)}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {currentRole === 'patient' && (
          <>
            {/* If patient is loaded and viewing dashboard */}
            {patientSubView === 'dashboard' && demoPatient ? (
              <div className="space-y-4">
                <div className="max-w-6xl mx-auto px-4 pt-4 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setPatientSubView('wizard');
                      setPatientWizardStep('identify');
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    ← Start New Intake Session
                  </button>
                  <button
                    onClick={() => setPatientSubView('wizard')}
                    className="text-xs font-bold text-teal-700 hover:text-teal-800 px-3 py-1 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
                  >
                    Open Intake Wizard
                  </button>
                </div>
                <PatientDashboard
                  patient={demoPatient}
                  onStartHistory={() => {
                    setPatientWizardStep('history');
                    setPatientSubView('wizard');
                  }}
                  onUploadDocument={() => {
                    setPatientWizardStep('documents');
                    setPatientSubView('wizard');
                  }}
                  onViewSummary={() => {
                    setPatientWizardStep('review');
                    setPatientSubView('wizard');
                  }}
                  onSelectLanguage={setCurrentLanguage}
                  onRefresh={reloadCurrentPatient}
                />
              </div>
            ) : (
              /* Patient Wizard Intake Flow */
              <div className="space-y-2">
                {demoPatient && (
                  <div className="max-w-5xl mx-auto px-4 pt-3 flex justify-between items-center text-xs">
                    <button
                      onClick={() => setPatientSubView('dashboard')}
                      className="text-teal-700 font-bold hover:underline flex items-center gap-1"
                    >
                      ← Back to Patient Dashboard ({demoPatient.demographics.name})
                    </button>
                    <span className="text-slate-400 font-mono">Token: {demoPatient.tokenNumber}</span>
                  </div>
                )}
                <PatientIntakeFlow
                  initialPatient={demoPatient}
                  initialStep={patientWizardStep}
                  currentLanguage={currentLanguage}
                  onSelectLanguage={setCurrentLanguage}
                  onIntakeCompleted={(completedRecord) => {
                    setDemoPatient(completedRecord);
                    setPatientSubView('dashboard');
                    if (completedRecord.status === 'Urgent') {
                      setUrgentAlertCount(prev => prev + 1);
                    }
                  }}
                  onReturnHome={() => {
                    setDemoPatient(null);
                    setCurrentRole('landing');
                  }}
                />
              </div>
            )}
          </>
        )}

        {currentRole === 'doctor' && (
          <DoctorDashboard
            onOpenPatientIntake={() => {
              setDemoPatient(null);
              setPatientSubView('wizard');
              setPatientWizardStep('identify');
              setCurrentRole('patient');
            }}
          />
        )}

        {currentRole === 'admin' && <AdminDashboard />}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        defaultTab={authModalDefaultTab}
      />

      {/* Supabase Status Modal */}
      <SupabaseStatusModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
      />

      {/* Accessibility Preferences Modal */}
      <AccessibilityModal
        isOpen={accessibilityModalOpen}
        onClose={() => setAccessibilityModalOpen(false)}
      />

      {/* ABDM / FHIR R4 Bundle Modal */}
      <AbdmModal
        isOpen={abdmModalOpen}
        onClose={() => setAbdmModalOpen(false)}
        patient={patientForAbdm}
      />

      {/* Red-Flag Safety Alert Modal */}
      <RedFlagModal
        isOpen={redFlagModalOpen}
        onClose={() => setRedFlagModalOpen(false)}
        reason={redFlagReason}
      />
    </div>
  );
}
