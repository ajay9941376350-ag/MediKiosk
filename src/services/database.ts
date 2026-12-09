import { supabase, isSupabaseConfigured, localDB } from './supabase';
import { 
  PatientRecord, 
  DoctorNote, 
  RedFlagAlert, 
  MedicalDocument, 
  MedicalTimelineEvent, 
  AdminStats, 
  HistoryAnswer, 
  AuditLog,
  ChiefComplaintData,
  AyushHistory,
  UserProfile
} from '../types';
import { INITIAL_PATIENTS } from '../data/mockData';

// -----------------------------------------------------------------------------
// PATIENTS
// -----------------------------------------------------------------------------

export async function fetchAllPatientsFromDB(params?: { department?: string; status?: string; search?: string }): Promise<PatientRecord[]> {
  try {
    let patientsRows: any[] = [];
    
    if (isSupabaseConfigured) {
      let query = supabase.from('patients').select('*').order('created_at', { ascending: false });
      if (params?.department && params.department !== 'All') {
        query = query.eq('department', params.department);
      }
      const { data, error } = await query;
      if (error) throw error;
      patientsRows = data || [];
    } else {
      patientsRows = localDB.getRecords('patients');
    }

    if (patientsRows.length === 0) {
      // If table is completely empty, seed initial demo patients
      await seedDemoDatabase();
      patientsRows = localDB.getRecords('patients');
    }

    // Filter local if not already filtered
    if (params?.department && params.department !== 'All') {
      patientsRows = patientsRows.filter(p => p.department.toLowerCase() === params.department?.toLowerCase());
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      patientsRows = patientsRows.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.patient_code && p.patient_code.toLowerCase().includes(q)) ||
        (p.demo_abha_id && p.demo_abha_id.toLowerCase().includes(q))
      );
    }

    // Hydrate each patient with their clinical history, consultation, alerts, and documents
    const fullRecords = await Promise.all(patientsRows.map(p => hydratePatientRecord(p)));
    
    // Status filter
    if (params?.status && params.status !== 'All') {
      return fullRecords.filter(p => p.status.toLowerCase() === params.status?.toLowerCase());
    }

    return fullRecords;
  } catch (err) {
    console.error('Error in fetchAllPatientsFromDB:', err);
    return INITIAL_PATIENTS;
  }
}

export async function fetchPatientByIdFromDB(patientId: string): Promise<PatientRecord | null> {
  try {
    let patientRow: any = null;
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('patients').select('*').eq('id', patientId).single();
      if (error) throw error;
      patientRow = data;
    } else {
      const all = localDB.getRecords('patients');
      patientRow = all.find((p: any) => p.id === patientId || p.patient_code === patientId);
    }

    if (!patientRow) return null;
    return await hydratePatientRecord(patientRow);
  } catch (err) {
    console.error('Error fetching patient by ID:', err);
    return null;
  }
}

export async function fetchPatientByCodeFromDB(patientCode: string): Promise<PatientRecord | null> {
  try {
    let patientRow: any = null;
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('patients').select('*').eq('patient_code', patientCode.toUpperCase()).single();
      if (error) throw error;
      patientRow = data;
    } else {
      const all = localDB.getRecords('patients');
      patientRow = all.find((p: any) => (p.patient_code || '').toUpperCase() === patientCode.toUpperCase());
    }

    if (!patientRow) return null;
    return await hydratePatientRecord(patientRow);
  } catch (err) {
    console.error('Error fetching patient by code:', err);
    return null;
  }
}

export async function createOrUpdatePatientInDB(patient: Partial<PatientRecord>): Promise<PatientRecord> {
  const patientId = patient.id || `pat-${Date.now()}`;
  const patientCode = patient.patientCode || patient.demographics?.patientCode || `CLIN-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const patientRow = {
    id: patientId,
    patient_code: patientCode,
    name: patient.demographics?.name || 'Anonymous Patient',
    age: patient.demographics?.age || 30,
    date_of_birth: patient.demographics?.dob || '1995-01-01',
    gender: patient.demographics?.gender || 'Other',
    phone: patient.demographics?.phone || '+91-9876543210',
    preferred_language: patient.preferredLanguage || 'en',
    department: patient.department || 'General Medicine',
    demo_abha_id: patient.demographics?.abhaDemoId || `91-${Math.floor(1000 + Math.random() * 9000)}-DEMO-ABHA`,
    updated_at: now,
  };

  // Upsert Patient Row
  if (isSupabaseConfigured) {
    await supabase.from('patients').upsert(patientRow);
  } else {
    const existing = localDB.getRecords('patients');
    const idx = existing.findIndex((p: any) => p.id === patientId);
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...patientRow };
      localDB.setRecords('patients', existing);
    } else {
      localDB.setRecords('patients', [{ ...patientRow, created_at: now }, ...existing]);
    }
  }

  // Save Consent Record if provided
  if (patient.consentGiven !== undefined) {
    const consentRow = {
      id: `cs-${patientId}`,
      patient_id: patientId,
      consent_given: patient.consentGiven,
      consent_version: 'v1.0-ABDM-PlainLanguage',
      consent_timestamp: now,
      created_at: now,
    };
    if (isSupabaseConfigured) {
      await supabase.from('consent_records').upsert(consentRow);
    } else {
      const records = localDB.getRecords('consent_records');
      const filtered = records.filter((r: any) => r.patient_id !== patientId);
      localDB.setRecords('consent_records', [consentRow, ...filtered]);
    }
  }

  // Save Clinical History
  const historyRow = {
    id: `hist-${patientId}`,
    patient_id: patientId,
    chief_complaint: patient.chiefComplaint?.primaryComplaint || '',
    duration: patient.chiefComplaint?.duration || '1 day',
    severity: patient.chiefComplaint?.severity || 5,
    history_present_illness: patient.chiefComplaint ? JSON.stringify(patient.chiefComplaint) : '',
    past_medical_history: patient.pastMedicalHistory || [],
    past_surgical_history: patient.pastSurgicalHistory || [],
    drug_history: patient.currentMedications || [],
    allergy_history: patient.allergies || [],
    family_history: patient.familyHistory || [],
    personal_history: patient.personalHistory || {},
    review_of_systems: patient.reviewOfSystems || {},
    ayush_history: patient.ayushHistory || {},
    status: patient.status === 'Consultation Completed' ? 'verified' : patient.status === 'History Completed' ? 'completed' : 'in_progress',
    updated_at: now,
  };

  if (isSupabaseConfigured) {
    await supabase.from('clinical_histories').upsert(historyRow);
  } else {
    const existingHist = localDB.getRecords('clinical_histories');
    const hIdx = existingHist.findIndex((h: any) => h.patient_id === patientId);
    if (hIdx >= 0) {
      existingHist[hIdx] = { ...existingHist[hIdx], ...historyRow };
      localDB.setRecords('clinical_histories', existingHist);
    } else {
      localDB.setRecords('clinical_histories', [{ ...historyRow, created_at: now }, ...existingHist]);
    }
  }

  // Save or Update Consultation record
  const token = patient.tokenNumber || `${patient.department?.includes('AYUSH') ? 'AY' : 'K'}-${Math.floor(100 + Math.random() * 899)}`;
  const statusDb = (
    patient.status === 'Waiting' ? 'waiting' :
    patient.status === 'Urgent' ? 'urgent' :
    patient.status === 'History Completed' ? 'history_completed' :
    patient.status === 'Consultation Completed' ? 'consultation_completed' : 'needs_review'
  );

  const consultationRow = {
    id: `cons-${patientId}`,
    patient_id: patientId,
    doctor_id: patient.assignedDoctorId || 'DOC-01',
    department: patient.department || 'General Medicine',
    token_number: token,
    status: statusDb,
    completed_at: patient.status === 'Consultation Completed' ? now : null,
  };

  if (isSupabaseConfigured) {
    await supabase.from('consultations').upsert(consultationRow);
  } else {
    const cons = localDB.getRecords('consultations');
    const cIdx = cons.findIndex((c: any) => c.patient_id === patientId);
    if (cIdx >= 0) {
      cons[cIdx] = { ...cons[cIdx], ...consultationRow };
      localDB.setRecords('consultations', cons);
    } else {
      localDB.setRecords('consultations', [{ ...consultationRow, created_at: now }, ...cons]);
    }
  }

  // Save Alerts if any
  if (patient.alerts && patient.alerts.length > 0) {
    for (const alt of patient.alerts) {
      const alertRow = {
        id: alt.id || `alt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        patient_id: patientId,
        alert_type: alt.alertType || 'Clinical Safety Red Flag',
        description: alt.description,
        priority: alt.priority,
        status: alt.status,
        created_at: alt.detectedAt || now,
      };
      if (isSupabaseConfigured) {
        await supabase.from('alerts').upsert(alertRow);
      } else {
        const alerts = localDB.getRecords('alerts');
        const aIdx = alerts.findIndex((a: any) => a.id === alertRow.id);
        if (aIdx >= 0) alerts[aIdx] = alertRow;
        else alerts.unshift(alertRow);
        localDB.setRecords('alerts', alerts);
      }
    }
  }

  // Log Audit Action
  await logAuditAction('patient_or_kiosk', 'SAVE_PATIENT_INTAKE', 'patients', patientId);

  // Return refreshed hydrated record
  const result = await fetchPatientByIdFromDB(patientId);
  return result || (patient as PatientRecord);
}

// -----------------------------------------------------------------------------
// HISTORY ANSWERS (TABLE: history_answers)
// -----------------------------------------------------------------------------

export async function saveHistoryAnswerToDB(
  patientId: string,
  question: string,
  answer: string,
  inputMethod: 'voice' | 'touch' | 'text' = 'touch',
  language: string = 'en'
): Promise<HistoryAnswer> {
  const row: HistoryAnswer = {
    id: `ans-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    patient_id: patientId,
    question,
    answer,
    input_method: inputMethod,
    language,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    await supabase.from('history_answers').insert(row);
  } else {
    const list = localDB.getRecords('history_answers');
    localDB.setRecords('history_answers', [row, ...list]);
  }

  return row;
}

export async function fetchHistoryAnswersFromDB(patientId: string): Promise<HistoryAnswer[]> {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from('history_answers').select('*').eq('patient_id', patientId).order('created_at', { ascending: true });
    return data || [];
  }
  const all = localDB.getRecords('history_answers');
  return all.filter((a: any) => a.patient_id === patientId);
}

// -----------------------------------------------------------------------------
// DOCUMENTS & SUPABASE STORAGE (TABLE: documents, BUCKET: medical-documents)
// -----------------------------------------------------------------------------

export async function uploadDocumentToStorage(
  patientId: string,
  file: File | Blob,
  fileName: string,
  documentType: string,
  extractedData?: any
): Promise<MedicalDocument> {
  const cleanType = documentType.toLowerCase().replace(' ', '_');
  const path = `${patientId}/${Date.now()}_${fileName}`;

  // 1. Upload to Supabase Storage
  let storageUrl = '';
  try {
    const { data: uploadData, error } = await supabase.storage.from('medical-documents').upload(path, file);
    if (!error && uploadData) {
      const { data: publicData } = supabase.storage.from('medical-documents').getPublicUrl(path);
      storageUrl = publicData?.publicUrl || '';
    }
  } catch (e) {
    console.warn('Storage upload fallback:', e);
  }

  // 2. Save Document Row in DB
  const docId = `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();

  const docRow = {
    id: docId,
    patient_id: patientId,
    document_type: cleanType.includes('presc') ? 'prescription' : cleanType.includes('lab') ? 'lab_report' : cleanType.includes('discharge') ? 'discharge_summary' : 'other',
    file_name: fileName,
    storage_path: path,
    document_date: extractedData?.documentDate || now.split('T')[0],
    processing_status: 'completed',
    extracted_text: extractedData?.ocrText || '',
    extracted_data: extractedData || {},
    created_at: now,
  };

  if (isSupabaseConfigured) {
    await supabase.from('documents').insert(docRow);
  } else {
    const docs = localDB.getRecords('documents');
    localDB.setRecords('documents', [docRow, ...docs]);
  }

  // 3. Save Extracted Medications if any into `medications` table
  if (extractedData?.extractedMedications) {
    for (const med of extractedData.extractedMedications) {
      const medRow = {
        id: `med-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        patient_id: patientId,
        medicine_name: med.medicineName,
        dosage: med.dosage || '',
        frequency: med.frequency || '',
        source_document_id: docId,
        verification_status: 'unverified',
        created_at: now,
      };
      if (isSupabaseConfigured) await supabase.from('medications').insert(medRow);
      else {
        const meds = localDB.getRecords('medications');
        localDB.setRecords('medications', [medRow, ...meds]);
      }
    }
  }

  // 4. Save Extracted Investigations if any into `investigations` table
  if (extractedData?.extractedInvestigations) {
    for (const inv of extractedData.extractedInvestigations) {
      const invRow = {
        id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        patient_id: patientId,
        test_name: inv.testName,
        result: inv.result,
        unit: inv.unit || inv.result.split(' ')[1] || '',
        reference_range: inv.referenceRange || '',
        status: inv.status || 'Normal',
        source_document_id: docId,
        created_at: now,
      };
      if (isSupabaseConfigured) await supabase.from('investigations').insert(invRow);
      else {
        const invs = localDB.getRecords('investigations');
        localDB.setRecords('investigations', [invRow, ...invs]);
      }
    }
  }

  // Return formatted MedicalDocument
  return {
    id: docId,
    patientId,
    documentType: documentType as any,
    fileName,
    documentDate: extractedData?.documentDate || now.split('T')[0],
    hospitalOrClinic: extractedData?.hospitalOrClinic || 'Hospital OPD',
    doctorName: extractedData?.doctorName || 'Attending Physician',
    ocrText: extractedData?.ocrText || '',
    extractedDiagnoses: extractedData?.extractedDiagnoses || [],
    extractedMedications: extractedData?.extractedMedications || [],
    extractedInvestigations: extractedData?.extractedInvestigations || [],
    extractedProcedures: extractedData?.extractedProcedures || [],
    confidenceScore: extractedData?.confidenceScore || 95,
    uploadedAt: now,
    processingState: 'Extraction Completed',
  };
}

export async function saveDocumentToDB(patientId: string, doc: Partial<MedicalDocument>): Promise<MedicalDocument> {
  const docId = doc.id || `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();
  const docRow = {
    id: docId,
    patient_id: patientId,
    document_type: (doc.documentType || 'other').toLowerCase().replace(' ', '_'),
    file_name: doc.fileName || 'Uploaded_Document.pdf',
    storage_path: (doc as any).fileUrl || `${patientId}/${doc.fileName || 'file.pdf'}`,
    document_date: doc.documentDate || now.split('T')[0],
    processing_status: 'completed',
    extracted_text: doc.extractedText || '',
    extracted_data: {
      diagnoses: doc.extractedDiagnoses || [],
      medications: doc.extractedMedications || [],
      investigations: doc.extractedInvestigations || [],
      confidenceScore: doc.confidenceScore || 95,
      hospitalOrClinic: doc.hospitalOrClinic,
      doctorName: doc.doctorName,
    },
    created_at: now,
  };

  if (isSupabaseConfigured) {
    await supabase.from('documents').insert(docRow);
  } else {
    const docs = localDB.getRecords('documents');
    localDB.setRecords('documents', [docRow, ...docs]);
  }

  return {
    id: docId,
    patientId,
    documentType: (doc.documentType || 'Lab Report') as any,
    fileName: doc.fileName || 'Uploaded_Document.pdf',
    documentDate: doc.documentDate || now.split('T')[0],
    hospitalOrClinic: doc.hospitalOrClinic || 'Hospital OPD',
    doctorName: doc.doctorName || 'Attending Physician',
    extractedText: doc.extractedText || '',
    extractedDiagnoses: doc.extractedDiagnoses || [],
    extractedMedications: doc.extractedMedications || [],
    extractedInvestigations: doc.extractedInvestigations || [],
    extractedProcedures: doc.extractedProcedures || [],
    confidenceScore: doc.confidenceScore || 95,
    uploadedAt: now,
    processingState: 'Completed',
    verificationStatus: 'Pending Doctor Verification',
  };
}

// -----------------------------------------------------------------------------
// DOCTOR ACTIONS (CONFIRM, NOTE, COMPLETE)
// -----------------------------------------------------------------------------

export async function addDoctorNoteToDB(
  patientId: string,
  doctorId: string,
  doctorName: string,
  note: string,
  prescriptionsPrescribed?: string,
  advice?: string
): Promise<DoctorNote> {
  const noteId = `note-${Date.now()}`;
  const now = new Date().toISOString();

  const noteRow = {
    id: noteId,
    patient_id: patientId,
    doctor_id: doctorId,
    note: `${note}${prescriptionsPrescribed ? `\nRx: ${prescriptionsPrescribed}` : ''}${advice ? `\nAdvice: ${advice}` : ''}`,
    created_at: now,
  };

  if (isSupabaseConfigured) {
    await supabase.from('doctor_notes').insert(noteRow);
  } else {
    const list = localDB.getRecords('doctor_notes');
    localDB.setRecords('doctor_notes', [noteRow, ...list]);
  }

  await logAuditAction(doctorId, 'ADD_DOCTOR_NOTE', 'patients', patientId);

  return {
    id: noteId,
    patientId,
    doctorId,
    doctorName,
    note,
    prescriptionsPrescribed,
    advice,
    createdAt: now,
  };
}

export async function confirmDoctorHistoryInDB(patientId: string, doctorId: string): Promise<boolean> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured) {
    await supabase.from('clinical_histories').update({ status: 'verified', updated_at: now }).eq('patient_id', patientId);
    await supabase.from('consultations').update({ status: 'history_completed' }).eq('patient_id', patientId);
  } else {
    const hist = localDB.getRecords('clinical_histories');
    const nextHist = hist.map((h: any) => h.patient_id === patientId ? { ...h, status: 'verified', updated_at: now } : h);
    localDB.setRecords('clinical_histories', nextHist);

    const cons = localDB.getRecords('consultations');
    const nextCons = cons.map((c: any) => c.patient_id === patientId ? { ...c, status: 'history_completed' } : c);
    localDB.setRecords('consultations', nextCons);
  }

  await logAuditAction(doctorId, 'CONFIRM_CLINICAL_HISTORY', 'clinical_histories', patientId);
  return true;
}

export async function resolveAlertInDB(alertId: string, resolvedBy: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    await supabase.from('alerts').update({ status: 'Resolved' }).eq('id', alertId);
  } else {
    const alerts = localDB.getRecords('alerts');
    const next = alerts.map((a: any) => a.id === alertId ? { ...a, status: 'Resolved' } : a);
    localDB.setRecords('alerts', next);
  }
  await logAuditAction(resolvedBy, 'RESOLVE_ALERT', 'alerts', alertId);
  return true;
}

export async function completeConsultationInDB(patientId: string, doctorId: string): Promise<boolean> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured) {
    await supabase.from('consultations').update({ status: 'consultation_completed', completed_at: now }).eq('patient_id', patientId);
  } else {
    const cons = localDB.getRecords('consultations');
    const nextCons = cons.map((c: any) => c.patient_id === patientId ? { ...c, status: 'consultation_completed', completed_at: now } : c);
    localDB.setRecords('consultations', nextCons);
  }

  await logAuditAction(doctorId, 'COMPLETE_CONSULTATION', 'consultations', patientId);
  return true;
}

// -----------------------------------------------------------------------------
// AUDIT LOGS (TABLE: audit_logs)
// -----------------------------------------------------------------------------

export async function logAuditAction(userId: string, action: string, entityType: string, entityId: string): Promise<void> {
  const auditRow: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    created_at: new Date().toISOString(),
  };

  try {
    if (isSupabaseConfigured) {
      await supabase.from('audit_logs').insert(auditRow);
    } else {
      const logs = localDB.getRecords('audit_logs');
      localDB.setRecords('audit_logs', [auditRow, ...logs.slice(0, 99)]);
    }
  } catch (e) {
    console.warn('Audit logging silent fallback:', e);
  }
}

export async function fetchAuditLogsFromDB(): Promise<AuditLog[]> {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
    return data || [];
  }
  return localDB.getRecords('audit_logs');
}

// -----------------------------------------------------------------------------
// ADMIN STATS & ANALYTICS
// -----------------------------------------------------------------------------

export async function fetchAdminStatsFromDB(): Promise<AdminStats> {
  const patients = await fetchAllPatientsFromDB();
  const alerts = isSupabaseConfigured ? (await supabase.from('alerts').select('*')).data || [] : localDB.getRecords('alerts');
  const activeAlerts = alerts.filter((a: any) => a.priority === 'Urgent' && a.status === 'Active');

  const deptCounts: Record<string, number> = {};
  const langCounts: Record<string, number> = {};

  patients.forEach(p => {
    deptCounts[p.department] = (deptCounts[p.department] || 0) + 1;
    const l = p.preferredLanguage || 'en';
    langCounts[l] = (langCounts[l] || 0) + 1;
  });

  const departmentBreakdown = Object.entries(deptCounts).map(([department, patientCount]) => ({
    department,
    patientCount,
    count: patientCount,
  }));

  const languageDistribution = Object.entries(langCounts).map(([language, count]) => ({
    language: language.toUpperCase(),
    count,
    percentage: Math.round((count / (patients.length || 1)) * 100),
  }));

  return {
    totalPatients: patients.length,
    todayPatients: patients.filter(p => p.createdAt?.startsWith(new Date().toISOString().split('T')[0])).length || patients.length,
    completedIntakes: patients.filter(p => p.status === 'History Completed' || p.status === 'Consultation Completed').length,
    pendingConsultations: patients.filter(p => p.status === 'Waiting' || p.status === 'History Completed' || p.status === 'Urgent').length,
    urgentAlerts: activeAlerts.length,
    activeDoctors: 6,
    averageIntakeMinutes: 4.8,
    departmentBreakdown,
    hourlyRegistrations: [
      { hour: '08:00', count: 4 },
      { hour: '09:00', count: 12 },
      { hour: '10:00', count: 19 },
      { hour: '11:00', count: 14 },
      { hour: '12:00', count: 8 },
      { hour: '13:00', count: 5 },
    ],
    languageDistribution,
  };
}

// -----------------------------------------------------------------------------
// HELPER: HYDRATE PATIENT RECORD FROM RELATIONAL DB TABLES
// -----------------------------------------------------------------------------

async function hydratePatientRecord(patientRow: any): Promise<PatientRecord> {
  const patientId = patientRow.id;

  // Retrieve associated records
  let historyRow: any = null;
  let consultationRow: any = null;
  let alertsList: any[] = [];
  let docsList: any[] = [];
  let notesList: any[] = [];

  if (isSupabaseConfigured) {
    const [hRes, cRes, aRes, dRes, nRes] = await Promise.all([
      supabase.from('clinical_histories').select('*').eq('patient_id', patientId).single(),
      supabase.from('consultations').select('*').eq('patient_id', patientId).single(),
      supabase.from('alerts').select('*').eq('patient_id', patientId),
      supabase.from('documents').select('*').eq('patient_id', patientId),
      supabase.from('doctor_notes').select('*').eq('patient_id', patientId),
    ]);
    historyRow = hRes.data;
    consultationRow = cRes.data;
    alertsList = aRes.data || [];
    docsList = dRes.data || [];
    notesList = nRes.data || [];
  } else {
    historyRow = localDB.getRecords('clinical_histories').find((h: any) => h.patient_id === patientId);
    consultationRow = localDB.getRecords('consultations').find((c: any) => c.patient_id === patientId);
    alertsList = localDB.getRecords('alerts').filter((a: any) => a.patient_id === patientId);
    docsList = localDB.getRecords('documents').filter((d: any) => d.patient_id === patientId);
    notesList = localDB.getRecords('doctor_notes').filter((n: any) => n.patient_id === patientId);
  }

  // Chief complaint
  let chiefComplaint: ChiefComplaintData = {
    primaryComplaint: historyRow?.chief_complaint || 'General Medical Consultation',
    duration: historyRow?.duration || '1 day',
    severity: historyRow?.severity || 5,
    associatedSymptoms: [],
  };

  try {
    if (historyRow?.history_present_illness && historyRow.history_present_illness.startsWith('{')) {
      const parsed = JSON.parse(historyRow.history_present_illness);
      chiefComplaint = { ...chiefComplaint, ...parsed };
    }
  } catch (e) {
    // Ignore JSON parse error
  }

  // Format Status
  const dbStatus = consultationRow?.status || 'waiting';
  let queueStatus: any = 'Waiting';
  if (dbStatus === 'urgent' || alertsList.some(a => a.priority === 'Urgent' && a.status === 'Active')) {
    queueStatus = 'Urgent';
  } else if (dbStatus === 'history_completed' || historyRow?.status === 'completed') {
    queueStatus = 'History Completed';
  } else if (dbStatus === 'consultation_completed') {
    queueStatus = 'Consultation Completed';
  } else if (dbStatus === 'needs_review') {
    queueStatus = 'Needs Review';
  }

  // Format Alerts
  const alerts: RedFlagAlert[] = alertsList.map(a => ({
    id: a.id,
    patientId: a.patient_id,
    alertType: a.alert_type,
    description: a.description,
    priority: a.priority,
    status: a.status,
    detectedAt: a.created_at,
  }));

  // Format Documents
  const documents: MedicalDocument[] = docsList.map(d => ({
    id: d.id,
    patientId: d.patient_id,
    documentType: (d.document_type === 'prescription' ? 'Prescription' :
                   d.document_type === 'lab_report' ? 'Laboratory Report' :
                   d.document_type === 'discharge_summary' ? 'Discharge Summary' : 'Other') as any,
    fileName: d.file_name,
    documentDate: d.document_date || d.created_at.split('T')[0],
    hospitalOrClinic: d.extracted_data?.hospital || 'Hospital OPD',
    doctorName: d.extracted_data?.doctor || 'Attending Physician',
    ocrText: d.extracted_text || '',
    extractedDiagnoses: d.extracted_data?.extractedDiagnoses || [],
    extractedMedications: d.extracted_data?.extractedMedications || [],
    extractedInvestigations: d.extracted_data?.extractedInvestigations || [],
    extractedProcedures: d.extracted_data?.procedures || [],
    confidenceScore: 95,
    uploadedAt: d.created_at,
    processingState: 'Completed',
  }));

  // Format Notes
  const doctorNotes: DoctorNote[] = notesList.map(n => ({
    id: n.id,
    patientId: n.patient_id,
    doctorId: n.doctor_id,
    doctorName: 'Attending Physician',
    note: n.note,
    createdAt: n.created_at,
  }));

  // Format Timeline
  const timeline: MedicalTimelineEvent[] = [
    {
      id: 'tl-today',
      date: patientRow.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
      title: 'Kiosk Automated Registration & History Taking',
      category: 'Consultation' as const,
      summary: `Patient registered for ${patientRow.department} OPD with chief complaint: ${chiefComplaint.primaryComplaint}.`,
    },
    ...documents.map(d => ({
      id: `tl-${d.id}`,
      date: d.documentDate,
      title: `${d.documentType} Uploaded`,
      category: (d.documentType.includes('Lab') ? 'Investigation' : 'Consultation') as MedicalTimelineEvent['category'],
      summary: `Verified document digitized from ${d.hospitalOrClinic}.`,
    })),
  ].sort((a, b) => (a.date > b.date ? -1 : 1));

  return {
    id: patientRow.id,
    patientCode: patientRow.patient_code,
    tokenNumber: consultationRow?.token_number || `T-${patientRow.id.slice(-3)}`,
    department: patientRow.department,
    preferredLanguage: patientRow.preferred_language || 'en',
    demographics: {
      name: patientRow.name,
      age: patientRow.age,
      dob: patientRow.date_of_birth,
      gender: patientRow.gender,
      phone: patientRow.phone,
      address: 'Registered OPD Address',
      abhaDemoId: patientRow.demo_abha_id || '91-DEMO-ABHA',
      patientId: patientRow.id,
      patientCode: patientRow.patient_code,
      isExistingPatient: true,
      department: patientRow.department,
    },
    consentGiven: true,
    chiefComplaint,
    pastMedicalHistory: historyRow?.past_medical_history || [],
    pastSurgicalHistory: historyRow?.past_surgical_history || [],
    currentMedications: historyRow?.drug_history || [],
    allergies: historyRow?.allergy_history || [],
    familyHistory: historyRow?.family_history || [],
    personalHistory: historyRow?.personal_history || {
      diet: 'Vegetarian',
      sleepHours: 7,
      sleepQuality: 'Normal',
      occupation: '',
    },
    reviewOfSystems: historyRow?.review_of_systems || {
      constitutional: 'Negative',
      cardiovascular: 'Negative',
      respiratory: 'Negative',
      gastrointestinal: 'Negative',
      neurological: 'Negative',
      musculoskeletal: 'Negative',
      integumentary: 'Negative',
    },
    ayushHistory: historyRow?.ayush_history,
    documents,
    timeline,
    alerts,
    doctorNotes,
    status: queueStatus,
    physicianConfirmedHistory: historyRow?.status === 'verified',
    createdAt: patientRow.created_at,
    updatedAt: patientRow.updated_at,
  };
}

export async function seedDemoDatabase(): Promise<void> {
  localDB.seedInitialData();
  await logAuditAction('admin', 'DATABASE_SEED_EXECUTED', 'system', 'cliniq-opd');
}
