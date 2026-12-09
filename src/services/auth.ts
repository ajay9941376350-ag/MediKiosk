import { supabase, isSupabaseConfigured } from './supabase';
import { UserRole, UserProfile, AuthSession, PatientRecord } from '../types';
import { createOrUpdatePatientInDB, fetchPatientByCodeFromDB, logAuditAction } from './database';

const SESSION_KEY = 'cliniq_active_session';

export function getStoredSessionSync(): AuthSession | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // Ignore
  }
  return null;
}

export async function getCurrentSession(): Promise<AuthSession> {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Error reading active session', e);
  }

  return {
    user: null,
    profile: null,
  };
}

export async function loginWithEmail(email: string, role: 'doctor' | 'admin', name?: string): Promise<AuthSession> {
  const isDoctor = role === 'doctor';
  const fullName = name || (isDoctor ? 'Dr. Neha Sharma, MD' : 'Hospital Operations Admin');
  
  const profile: UserProfile = {
    id: `prof-${role}-${Date.now()}`,
    full_name: fullName,
    role,
    phone: isDoctor ? '+91 98450 11223' : '+91 98450 99887',
    language: 'en',
    created_at: new Date().toISOString(),
  };

  const session: AuthSession = {
    user: {
      id: `user-${role}`,
      email,
      role,
    },
    profile,
  };

  try {
    if (isSupabaseConfigured) {
      // In a real Supabase configured project, sign in or sign up
      await supabase.auth.signInWithPassword({ email, password: 'cliniq-demo-password' }).catch(() => null);
    }
  } catch (e) {
    console.warn('Supabase auth non-blocking:', e);
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  await logAuditAction(session.user?.id || 'unknown', `LOGIN_${role.toUpperCase()}`, 'profiles', profile.id);
  window.dispatchEvent(new CustomEvent('cliniq_auth_change', { detail: session }));
  return session;
}

export async function loginOrRegisterPatient(patientName: string, phone: string, language: string = 'en', existingCode?: string): Promise<{ session: AuthSession; patient: PatientRecord }> {
  let patientRecord: PatientRecord | null = null;

  if (existingCode) {
    patientRecord = await fetchPatientByCodeFromDB(existingCode);
  }

  const patientCode = existingCode || `CLIN-${Math.floor(1000 + Math.random() * 9000)}`;
  const patientId = patientRecord?.id || `pat-${Date.now()}`;

  if (!patientRecord) {
    patientRecord = await createOrUpdatePatientInDB({
      id: patientId,
      patientCode,
      preferredLanguage: language as any,
      department: 'General Medicine',
      demographics: {
        name: patientName || 'Ravi Kumar',
        age: 38,
        dob: '1988-04-12',
        gender: 'Male',
        phone: phone || '+91 98451 23456',
        address: 'MG Road, Bangalore',
        abhaDemoId: `91-${Math.floor(1000 + Math.random() * 9000)}-DEMO-ABHA`,
        patientId,
        patientCode,
        isExistingPatient: false,
        department: 'General Medicine',
      },
      status: 'Waiting',
      tokenNumber: `K-${Math.floor(100 + Math.random() * 899)}`,
    });
  }

  const profile: UserProfile = {
    id: `prof-pat-${patientId}`,
    user_id: patientId,
    full_name: patientRecord.demographics.name,
    role: 'patient',
    phone: patientRecord.demographics.phone,
    language: patientRecord.preferredLanguage || language,
    patient_code: patientCode,
    created_at: new Date().toISOString(),
  };

  const session: AuthSession = {
    user: {
      id: patientId,
      role: 'patient',
    },
    profile,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  await logAuditAction(patientId, 'PATIENT_AUTHENTICATED', 'patients', patientId);
  window.dispatchEvent(new CustomEvent('cliniq_auth_change', { detail: session }));

  return { session, patient: patientRecord };
}

export async function logoutSession(): Promise<void> {
  const current = await getCurrentSession();
  if (current.user) {
    await logAuditAction(current.user.id, 'LOGOUT', 'profiles', current.profile?.id || 'unknown');
  }
  localStorage.removeItem(SESSION_KEY);
  if (isSupabaseConfigured) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // Ignore
    }
  }
  window.dispatchEvent(new CustomEvent('cliniq_auth_change', { detail: null }));
}

export const logout = logoutSession;
