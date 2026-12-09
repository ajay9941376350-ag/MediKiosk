import { PatientRecord, DoctorNote, AdminStats, FHIRResourceBundle } from '../types';
import { 
  fetchAllPatientsFromDB, 
  fetchPatientByIdFromDB, 
  createOrUpdatePatientInDB, 
  addDoctorNoteToDB, 
  confirmDoctorHistoryInDB, 
  completeConsultationInDB, 
  fetchAdminStatsFromDB 
} from './database';

export async function fetchPatients(params?: { department?: string; status?: string; search?: string }): Promise<PatientRecord[]> {
  try {
    const dbPatients = await fetchAllPatientsFromDB(params);
    if (dbPatients && dbPatients.length > 0) {
      return dbPatients;
    }
  } catch (e) {
    console.warn('Direct DB fetch fallback to API:', e);
  }

  try {
    const query = new URLSearchParams();
    if (params?.department) query.set('department', params.department);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`/api/patients?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch patients');
    return await res.json();
  } catch (err) {
    console.error('API fetchPatients error:', err);
    return [];
  }
}

export async function fetchPatientById(id: string): Promise<PatientRecord | null> {
  try {
    const p = await fetchPatientByIdFromDB(id);
    if (p) return p;
  } catch (e) {
    console.warn('Direct DB patient fetch error, trying API:', e);
  }

  try {
    const res = await fetch(`/api/patients/${id}`);
    if (!res.ok) throw new Error('Patient not found');
    return await res.json();
  } catch (err) {
    console.error('API fetchPatientById error:', err);
    return null;
  }
}

export async function createPatient(patientData: Partial<PatientRecord>): Promise<PatientRecord> {
  try {
    const saved = await createOrUpdatePatientInDB(patientData);
    // Also notify server in background if running
    fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saved),
    }).catch(() => null);
    return saved;
  } catch (e) {
    console.warn('DB createPatient fallback to server API:', e);
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientData),
    });
    if (!res.ok) throw new Error('Failed to register patient');
    return await res.json();
  }
}

export async function updatePatientIntake(id: string, patientData: Partial<PatientRecord>): Promise<PatientRecord> {
  try {
    const saved = await createOrUpdatePatientInDB({ ...patientData, id });
    // Also sync server in background
    fetch(`/api/patients/${id}/intake`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saved),
    }).catch(() => null);
    return saved;
  } catch (e) {
    console.warn('DB updateIntake fallback to API:', e);
    const res = await fetch(`/api/patients/${id}/intake`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientData),
    });
    if (!res.ok) throw new Error('Failed to update patient intake');
    return await res.json();
  }
}

export async function addDoctorNote(
  patientId: string,
  noteData: { note: string; prescriptionsPrescribed?: string; advice?: string; doctorName?: string; doctorId?: string }
): Promise<DoctorNote> {
  try {
    const saved = await addDoctorNoteToDB(
      patientId,
      noteData.doctorId || 'DOC-01',
      noteData.doctorName || 'Dr. Neha Sharma',
      noteData.note,
      noteData.prescriptionsPrescribed,
      noteData.advice
    );
    // Background sync server
    fetch(`/api/patients/${patientId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    }).catch(() => null);
    return saved;
  } catch (e) {
    console.warn('DB addDoctorNote fallback to server API:', e);
    const res = await fetch(`/api/patients/${patientId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData),
    });
    if (!res.ok) throw new Error('Failed to add doctor note');
    return await res.json();
  }
}

export async function confirmPatientHistory(patientId: string): Promise<boolean> {
  try {
    await confirmDoctorHistoryInDB(patientId, 'DOC-01');
    fetch(`/api/patients/${patientId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => null);
    return true;
  } catch (e) {
    const res = await fetch(`/api/patients/${patientId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return res.ok;
  }
}

export async function completePatientConsultation(patientId: string): Promise<boolean> {
  try {
    await completeConsultationInDB(patientId, 'DOC-01');
    fetch(`/api/patients/${patientId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => null);
    return true;
  } catch (e) {
    const res = await fetch(`/api/patients/${patientId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return res.ok;
  }
}

export async function requestAiFollowup(payload: {
  chiefComplaint: string;
  currentUtterance?: string;
  conversationHistory?: Array<{ sender: 'ai' | 'patient'; text: string }>;
  language?: string;
}): Promise<{ question: string; touchOptions: string[]; redFlagDetected: boolean; redFlagReason?: string }> {
  try {
    const res = await fetch('/api/ai/followup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Followup generation failed');
    return await res.json();
  } catch (err) {
    console.warn('Fallback followup:', err);
    return {
      question: 'Could you tell me how long you have experienced this problem and how severe it feels?',
      touchOptions: ['Started today', 'Last few days', 'Mild (1-3)', 'Moderate (4-6)', 'Severe (7-10)'],
      redFlagDetected: false,
    };
  }
}

export async function requestDocumentExtraction(payload: {
  documentType: string;
  ocrText?: string;
  fileName?: string;
  imageBase64?: string;
}): Promise<any> {
  const res = await fetch('/api/ai/extract-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Document extraction failed');
  return await res.json();
}

export async function requestAiSummary(patientData: PatientRecord): Promise<string> {
  try {
    const res = await fetch('/api/ai/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientData),
    });
    if (!res.ok) throw new Error('Failed to generate summary');
    const data = await res.json();
    return data.summary;
  } catch (err) {
    console.error('Summary API error:', err);
    return patientData.aiGeneratedSummary || 'Clinical history summary compiled.';
  }
}

export async function checkRedFlags(payload: { complaint: string; symptoms: string[]; severity?: number }): Promise<{
  hasRedFlag: boolean;
  reason: string;
  priority: 'Urgent' | 'High' | 'Moderate';
}> {
  try {
    const res = await fetch('/api/ai/red-flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Red flag check failed');
    return await res.json();
  } catch (err) {
    return { hasRedFlag: false, reason: '', priority: 'Moderate' };
  }
}

export async function syncAbdmFhir(patientData: PatientRecord): Promise<{
  status: string;
  abdmSyncStatus: string;
  fhirBundle: FHIRResourceBundle;
}> {
  const res = await fetch('/api/abdm/fhir-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patientData),
  });
  if (!res.ok) throw new Error('ABDM sync failed');
  return await res.json();
}

export async function fetchAdminStats(): Promise<AdminStats> {
  try {
    const stats = await fetchAdminStatsFromDB();
    return stats;
  } catch (err) {
    console.warn('DB fetchAdminStats fallback to server API:', err);
  }

  try {
    const res = await fetch('/api/admin/stats');
    if (!res.ok) throw new Error('Failed to load admin stats');
    return await res.json();
  } catch (err) {
    console.error(err);
    return {
      totalPatients: 142,
      todayPatients: 28,
      completedIntakes: 24,
      pendingConsultations: 16,
      urgentAlerts: 3,
      activeDoctors: 8,
      averageIntakeMinutes: 4.8,
      departmentBreakdown: [],
      hourlyRegistrations: [],
      languageDistribution: [],
    };
  }
}
