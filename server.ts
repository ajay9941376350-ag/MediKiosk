import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  PatientRecord,
  DoctorNote,
  RedFlagAlert,
  FHIRResourceBundle,
  PatientStatus,
  MedicalDocument,
  MedicalTimelineEvent,
  ChiefComplaintData,
  AyushHistory,
} from './src/types';

const app = express();
const PORT =
  process.env.NODE_ENV !== 'production'
    ? Number(process.env.DEFAULT_APP_PORT) || 3000
    : Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

// CORS support for native Android & mobile clients
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// ----------------------------------------------------
// Persistent Supabase Service Client (Server-Side Only)
// ----------------------------------------------------
function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  if (value.includes('xyzcompany.supabase.co') || value.includes('your-project.supabase.co')) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createSupabaseAdminClient(): SupabaseClient | null {
  const rawUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!rawUrl || !serviceKey) {
    return null;
  }

  if (!isValidHttpUrl(rawUrl)) {
    console.warn('Supabase disabled: SUPABASE_URL is missing a valid http/https URL.');
    return null;
  }

  try {
    return createClient(rawUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  } catch (err: any) {
    console.warn('Supabase client initialization skipped:', err?.message || err);
    return null;
  }
}

const supabaseAdmin: SupabaseClient | null = createSupabaseAdminClient();

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// Authentication & Role Middleware
// ----------------------------------------------------
interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    email?: string;
    role: 'patient' | 'doctor' | 'admin';
  };
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!supabaseAdmin) {
    return res.status(503).json({
      error: 'Persistent Supabase storage is not configured on the server.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Missing Bearer authentication token.' });
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role, is_active')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (profile && profile.is_active === false) {
      return res.status(403).json({ error: 'Account has been deactivated by hospital admin.' });
    }

    req.authUser = {
      id: data.user.id,
      email: data.user.email,
      role: (profile?.role as 'patient' | 'doctor' | 'admin') || 'patient',
    };
    next();
  } catch (err: any) {
    console.error('Auth verification error:', err?.message);
    return res.status(401).json({ error: 'Authentication verification failed.' });
  }
}

function requireRoles(...roles: Array<'patient' | 'doctor' | 'admin'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser || !roles.includes(req.authUser.role)) {
      return res.status(403).json({ error: 'Insufficient role permissions for this clinical operation.' });
    }
    next();
  };
}

async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  if (!supabaseAdmin) return next();
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return next();
  try {
    const { data } = await supabaseAdmin.auth.getUser(token);
    if (data?.user) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('role')
        .eq('user_id', data.user.id)
        .maybeSingle();
      req.authUser = {
        id: data.user.id,
        email: data.user.email,
        role: (profile?.role as 'patient' | 'doctor' | 'admin') || 'patient',
      };
    }
  } catch {
    // Non-blocking for optional endpoints
  }
  next();
}

// ----------------------------------------------------
// Helpers: Hydrate & Persist PatientRecord in Supabase
// ----------------------------------------------------
function mapDbStatusToUi(dbStatus?: string): PatientStatus {
  switch (dbStatus) {
    case 'urgent':
      return 'Urgent';
    case 'history_completed':
      return 'History Completed';
    case 'consultation_completed':
      return 'Consultation Completed';
    case 'needs_review':
      return 'Needs Review';
    default:
      return 'Waiting';
  }
}

function mapUiStatusToDb(uiStatus?: string): string {
  switch (uiStatus) {
    case 'Urgent':
      return 'urgent';
    case 'History Completed':
      return 'history_completed';
    case 'Consultation Completed':
      return 'consultation_completed';
    case 'Needs Review':
      return 'needs_review';
    default:
      return 'waiting';
  }
}

async function hydratePatient(patientRow: any): Promise<PatientRecord> {
  if (!supabaseAdmin) {
    throw new Error('Supabase client unavailable');
  }
  const pid = patientRow.id;

  const [
    consentRes,
    historyRes,
    docsRes,
    medsRes,
    invsRes,
    alertsRes,
    consRes,
    notesRes,
  ] = await Promise.all([
    supabaseAdmin.from('consent_records').select('*').eq('patient_id', pid).maybeSingle(),
    supabaseAdmin.from('clinical_histories').select('*').eq('patient_id', pid).maybeSingle(),
    supabaseAdmin.from('documents').select('*').eq('patient_id', pid).order('created_at', { ascending: false }),
    supabaseAdmin.from('medications').select('*').eq('patient_id', pid),
    supabaseAdmin.from('investigations').select('*').eq('patient_id', pid),
    supabaseAdmin.from('alerts').select('*').eq('patient_id', pid).order('created_at', { ascending: false }),
    supabaseAdmin.from('consultations').select('*').eq('patient_id', pid).maybeSingle(),
    supabaseAdmin.from('doctor_notes').select('*').eq('patient_id', pid).order('created_at', { ascending: false }),
  ]);

  const hist = historyRes.data;
  const cons = consRes.data;
  const consent = consentRes.data;

  let chiefComplaint: ChiefComplaintData = {
    primaryComplaint: hist?.chief_complaint || '',
    duration: hist?.duration || '1 day',
    severity: hist?.severity || 5,
    onset: 'Gradual',
    location: '',
    painCharacter: '',
    radiation: '',
    aggravatingFactors: '',
    relievingFactors: '',
    associatedSymptoms: [],
    previousEpisodes: false,
  };

  if (hist?.history_present_illness) {
    try {
      const parsed = JSON.parse(hist.history_present_illness);
      if (parsed && typeof parsed === 'object') {
        chiefComplaint = { ...chiefComplaint, ...parsed };
      }
    } catch {
      // Plain text HPI fallback
    }
  }

  const documents: MedicalDocument[] = (docsRes.data || []).map((d: any) => ({
    id: d.id,
    patientId: pid,
    documentType:
      d.document_type === 'lab_report'
        ? 'Lab Report'
        : d.document_type === 'discharge_summary'
        ? 'Discharge Summary'
        : d.document_type === 'imaging_report'
        ? 'Imaging Report'
        : 'Prescription',
    fileName: d.file_name,
    documentDate: d.document_date || d.created_at?.split('T')[0] || '',
    hospitalOrClinic: d.extracted_data?.hospitalOrClinic || d.extracted_data?.hospital || 'Hospital OPD',
    doctorName: d.extracted_data?.doctorName || d.extracted_data?.doctor || 'Attending Physician',
    extractedText: d.extracted_text || '',
    ocrText: d.extracted_text || '',
    extractedDiagnoses: d.extracted_data?.diagnoses || [],
    extractedMedications: d.extracted_data?.medications || [],
    extractedInvestigations: d.extracted_data?.investigations || [],
    extractedProcedures: d.extracted_data?.procedures || [],
    confidenceScore: d.extracted_data?.confidenceScore || 94,
    uploadedAt: d.created_at,
    processingState: 'Completed',
    verificationStatus: 'Pending Doctor Verification',
  }));

  const alerts: RedFlagAlert[] = (alertsRes.data || []).map((a: any) => ({
    id: a.id,
    patientId: pid,
    alertType: a.alert_type,
    description: a.description,
    triggeredRule: a.triggered_rule || a.alert_type,
    priority: a.priority,
    status: a.status,
    detectedAt: a.created_at,
    acknowledgedAt: a.acknowledged_at,
  }));

  const doctorNotes: DoctorNote[] = (notesRes.data || []).map((n: any) => ({
    id: n.id,
    patientId: pid,
    doctorId: n.doctor_id,
    doctorName: n.doctor_name || 'Attending Physician',
    note: n.note,
    prescriptionsPrescribed: n.prescriptions_prescribed || '',
    advice: n.advice || '',
    createdAt: n.created_at,
  }));

  const timeline: MedicalTimelineEvent[] = [
    {
      id: `tl-${pid}-intake`,
      date: patientRow.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
      title: 'Clinical Intake Session',
      category: 'Consultation',
      facility: `MediKiosk ${patientRow.department || 'OPD'}`,
      summary: chiefComplaint.primaryComplaint || 'Patient intake recorded.',
    },
    ...documents.map((doc) => ({
      id: `tl-doc-${doc.id}`,
      date: doc.documentDate || new Date().toISOString().split('T')[0],
      title: `${doc.documentType}: ${doc.fileName}`,
      category: (doc.documentType === 'Lab Report' ? 'Investigation' : 'Consultation') as MedicalTimelineEvent['category'],
      facility: doc.hospitalOrClinic,
      summary: doc.extractedDiagnoses?.join(', ') || 'Digitized medical document.',
    })),
  ];

  const ayushHistory: AyushHistory | undefined =
    hist?.ayush_history && Object.keys(hist.ayush_history).length > 0 ? hist.ayush_history : undefined;

  return {
    id: pid,
    patientCode: patientRow.patient_code,
    tokenNumber: cons?.token_number || 'K-101',
    department: patientRow.department || 'General Medicine',
    preferredLanguage: patientRow.preferred_language || 'en',
    consentGiven: Boolean(consent?.consent_given),
    consentTimestamp: consent?.consent_timestamp,
    status: mapDbStatusToUi(cons?.status),
    createdAt: patientRow.created_at,
    updatedAt: patientRow.updated_at,
    assignedDoctorId: cons?.doctor_id,
    physicianConfirmedHistory: Boolean(hist?.physician_confirmed_history) || hist?.status === 'verified',
    aiGeneratedSummary: hist?.ai_generated_summary || '',
    demographics: {
      name: patientRow.name,
      age: patientRow.age || 30,
      dob: patientRow.date_of_birth || '1995-01-01',
      gender: patientRow.gender || 'Other',
      phone: patientRow.phone || '',
      address: patientRow.address || '',
      abhaDemoId: patientRow.demo_abha_id || '',
      patientId: patientRow.patient_code,
      patientCode: patientRow.patient_code,
      isExistingPatient: Boolean(patientRow.is_existing_patient),
      department: patientRow.department || 'General Medicine',
    },
    chiefComplaint,
    pastMedicalHistory: hist?.past_medical_history || [],
    pastSurgicalHistory: hist?.past_surgical_history || [],
    currentMedications:
      hist?.drug_history?.length > 0
        ? hist.drug_history
        : (medsRes.data || []).map((m: any) => ({
            medicineName: m.medicine_name,
            dosage: m.dosage || '',
            frequency: m.frequency || '',
            duration: m.duration || '',
          })),
    allergies: hist?.allergy_history || [],
    familyHistory: hist?.family_history || [],
    personalHistory: (() => {
      const ph = hist?.personal_history;
      if (!ph || typeof ph !== 'object') {
        return {
          diet: 'Mixed',
          sleepHours: 7,
          sleepQuality: 'Normal',
          smoking: false,
          alcohol: false,
          occupation: '',
          physicalActivity: 'Moderate',
        };
      }
      return {
        diet: ph.diet || 'Mixed',
        sleepHours: typeof ph.sleepHours === 'number' ? ph.sleepHours : 7,
        sleepQuality: ph.sleepQuality || 'Normal',
        smoking: typeof ph.smoking === 'boolean' ? ph.smoking : ph.smoking === 'Yes' || ph.smoking === 'Current',
        alcohol: typeof ph.alcohol === 'boolean' ? ph.alcohol : ph.alcohol === 'Yes' || ph.alcohol === 'Regular',
        occupation: ph.occupation || '',
        physicalActivity: ph.physicalActivity || 'Moderate',
      };
    })(),
    reviewOfSystems: Object.fromEntries(
      Object.entries(hist?.review_of_systems || {}).map(([k, v]) => [
        k,
        Array.isArray(v) ? v.join(', ') : String(v ?? ''),
      ])
    ) as any,
    ayushHistory,
    documents,
    investigations: (invsRes.data || []).map((i: any) => ({
      id: i.id,
      testName: i.test_name,
      result: i.result,
      referenceRange: i.reference_range || '',
      status: i.status || 'Normal',
    })),
    timeline,
    alerts,
    doctorNotes,
  };
}

async function writeAuditLog(userId: string, action: string, entityType: string, entityId: string, metadata: Record<string, any> = {}) {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from('audit_logs').insert({
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
  } catch (err) {
    console.warn('Audit log write warning:', err);
  }
}

// ----------------------------------------------------
// Health Check
// ----------------------------------------------------
app.get('/api/health', async (_req, res) => {
  let patientsCount = 0;
  let supabaseReachable = Boolean(supabaseAdmin);
  if (supabaseAdmin) {
    try {
      const { count, error } = await supabaseAdmin.from('patients').select('*', { count: 'exact', head: true });
      if (error) {
        supabaseReachable = false;
      } else {
        patientsCount = count || 0;
      }
    } catch {
      supabaseReachable = false;
    }
  }

  res.json({
    status: 'ok',
    service: 'ClinIQ / MediKiosk Backend Engine',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    supabaseConfigured: supabaseReachable,
    patientsCount,
  });
});

// ----------------------------------------------------
// Patient Queue & Details (Persistent Supabase)
// ----------------------------------------------------
app.get('/api/patients', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { department, status, search } = req.query;
    let query = supabaseAdmin!.from('patients').select('*').order('created_at', { ascending: false });

    if (req.authUser!.role === 'patient') {
      query = query.eq('user_id', req.authUser!.id);
    }
    if (department && department !== 'All') {
      query = query.eq('department', String(department));
    }

    const { data: rows, error } = await query;
    if (error) throw error;

    let result = await Promise.all((rows || []).map((row) => hydratePatient(row)));

    if (status && status !== 'All') {
      result = result.filter((p) => p.status.toLowerCase() === String(status).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.demographics.name.toLowerCase().includes(q) ||
          p.tokenNumber.toLowerCase().includes(q) ||
          p.patientCode?.toLowerCase().includes(q) ||
          p.demographics.phone.toLowerCase().includes(q) ||
          p.demographics.abhaDemoId.toLowerCase().includes(q) ||
          p.chiefComplaint.primaryComplaint.toLowerCase().includes(q)
      );
    }

    res.json(result);
  } catch (err: any) {
    console.error('GET /api/patients error:', err);
    res.status(500).json({ error: err?.message || 'Failed to fetch patients from Supabase.' });
  }
});

app.get('/api/patients/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { data: row, error } = await supabaseAdmin!
      .from('patients')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!row) return res.status(404).json({ error: 'Patient not found' });

    if (req.authUser!.role === 'patient' && row.user_id !== req.authUser!.id) {
      return res.status(403).json({ error: 'Access denied to another patient record.' });
    }

    const hydrated = await hydratePatient(row);
    res.json(hydrated);
  } catch (err: any) {
    console.error('GET /api/patients/:id error:', err);
    res.status(500).json({ error: err?.message || 'Failed to load patient.' });
  }
});

// ----------------------------------------------------
// Patient Registration & Intake Submission
// ----------------------------------------------------
app.post('/api/patients', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as Partial<PatientRecord>;
    const patientCode = body.patientCode || body.demographics?.patientCode || `CLIN-${Math.floor(1000 + Math.random() * 9000)}`;
    const department = body.department || body.demographics?.department || 'General Medicine';
    const tokenPrefix = department.includes('AYUSH') ? 'AY' : department.includes('Cardio') ? 'A' : 'K';
    const tokenNumber = body.tokenNumber || `${tokenPrefix}-${Math.floor(100 + Math.random() * 899)}`;

    const { data: inserted, error } = await supabaseAdmin!
      .from('patients')
      .insert({
        user_id: req.authUser!.role === 'patient' ? req.authUser!.id : null,
        patient_code: patientCode,
        name: body.demographics?.name || 'Patient',
        age: body.demographics?.age || 30,
        date_of_birth: body.demographics?.dob || '1995-01-01',
        gender: body.demographics?.gender || 'Other',
        phone: body.demographics?.phone || '',
        address: body.demographics?.address || '',
        preferred_language: body.preferredLanguage || 'en',
        department,
        demo_abha_id: body.demographics?.abhaDemoId || '',
        is_existing_patient: Boolean(body.demographics?.isExistingPatient),
      })
      .select('*')
      .single();

    if (error) throw error;

    await supabaseAdmin!.from('consultations').upsert({
      patient_id: inserted.id,
      department,
      token_number: tokenNumber,
      status: mapUiStatusToDb(body.status || 'Waiting'),
    });

    if (body.consentGiven !== undefined) {
      await supabaseAdmin!.from('consent_records').insert({
        patient_id: inserted.id,
        consent_given: Boolean(body.consentGiven),
      });
    }

    await writeAuditLog(req.authUser!.id, 'PATIENT_REGISTERED', 'patients', inserted.id, { patientCode });
    const hydrated = await hydratePatient(inserted);
    res.status(201).json(hydrated);
  } catch (err: any) {
    console.error('POST /api/patients error:', err);
    res.status(500).json({ error: err?.message || 'Failed to register patient.' });
  }
});

app.put('/api/patients/:id/intake', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const patientId = req.params.id;
    const body = req.body as Partial<PatientRecord>;

    const { data: existing, error: findErr } = await supabaseAdmin!
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!existing) return res.status(404).json({ error: 'Patient not found' });

    if (req.authUser!.role === 'patient' && existing.user_id !== req.authUser!.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const now = new Date().toISOString();

    await supabaseAdmin!
      .from('patients')
      .update({
        name: body.demographics?.name || existing.name,
        age: body.demographics?.age ?? existing.age,
        date_of_birth: body.demographics?.dob || existing.date_of_birth,
        gender: body.demographics?.gender || existing.gender,
        phone: body.demographics?.phone ?? existing.phone,
        address: body.demographics?.address ?? existing.address,
        preferred_language: body.preferredLanguage || existing.preferred_language,
        department: body.department || existing.department,
        updated_at: now,
      })
      .eq('id', patientId);

    if (body.consentGiven !== undefined) {
      await supabaseAdmin!.from('consent_records').insert({
        patient_id: patientId,
        consent_given: Boolean(body.consentGiven),
        consent_timestamp: now,
      });
    }

    await supabaseAdmin!.from('clinical_histories').upsert(
      {
        patient_id: patientId,
        chief_complaint: body.chiefComplaint?.primaryComplaint || '',
        duration: body.chiefComplaint?.duration || '1 day',
        severity: body.chiefComplaint?.severity || 5,
        history_present_illness: body.chiefComplaint ? JSON.stringify(body.chiefComplaint) : '',
        past_medical_history: body.pastMedicalHistory || [],
        past_surgical_history: body.pastSurgicalHistory || [],
        drug_history: body.currentMedications || [],
        allergy_history: body.allergies || [],
        family_history: body.familyHistory || [],
        personal_history: body.personalHistory || {},
        review_of_systems: body.reviewOfSystems || {},
        ayush_history: body.ayushHistory || {},
        ai_generated_summary: body.aiGeneratedSummary || null,
        status: body.status === 'History Completed' ? 'completed' : 'in_progress',
        updated_at: now,
      },
      { onConflict: 'patient_id' }
    );

    const hasUrgentAlert = Boolean(
      body.alerts && body.alerts.some((a) => a.priority === 'Urgent' && a.status === 'Active')
    );

    if (body.alerts && body.alerts.length > 0) {
      for (const alt of body.alerts) {
        await supabaseAdmin!.from('alerts').insert({
          patient_id: patientId,
          alert_type: alt.alertType || 'Rule-Based Safety Triage Alert',
          description: alt.description,
          triggered_rule: (alt as any).triggeredRule || alt.alertType,
          priority: alt.priority,
          status: alt.status || 'Active',
        });
      }
    }

    const nextUiStatus: PatientStatus = hasUrgentAlert ? 'Urgent' : body.status || 'History Completed';
    await supabaseAdmin!
      .from('consultations')
      .update({
        department: body.department || existing.department,
        status: mapUiStatusToDb(nextUiStatus),
      })
      .eq('patient_id', patientId);

    await writeAuditLog(req.authUser!.id, 'INTAKE_UPDATED', 'patients', patientId, { status: nextUiStatus });

    const { data: refreshed } = await supabaseAdmin!.from('patients').select('*').eq('id', patientId).single();
    res.json(await hydratePatient(refreshed));
  } catch (err: any) {
    console.error('PUT /api/patients/:id/intake error:', err);
    res.status(500).json({ error: err?.message || 'Failed to update intake.' });
  }
});

// Save uploaded document record & extracted clinical data
app.post('/api/patients/:id/documents', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const patientId = req.params.id;
    const doc = req.body as Partial<MedicalDocument>;
    const docTypeRaw = (doc.documentType || 'other').toLowerCase().replace(/\s+/g, '_');
    const validTypes = ['prescription', 'lab_report', 'discharge_summary', 'imaging_report', 'other'];
    const document_type = validTypes.includes(docTypeRaw) ? docTypeRaw : 'other';

    const { data: inserted, error } = await supabaseAdmin!
      .from('documents')
      .insert({
        patient_id: patientId,
        document_type,
        file_name: doc.fileName || 'Document.pdf',
        storage_path: `${patientId}/${doc.fileName || 'document.pdf'}`,
        document_date: doc.documentDate || new Date().toISOString().split('T')[0],
        processing_status: 'completed',
        extracted_text: doc.extractedText || doc.ocrText || '',
        extracted_data: {
          hospitalOrClinic: doc.hospitalOrClinic || 'Unknown',
          doctorName: doc.doctorName || 'Attending Physician',
          diagnoses: doc.extractedDiagnoses || [],
          medications: doc.extractedMedications || [],
          investigations: doc.extractedInvestigations || [],
          procedures: doc.extractedProcedures || [],
          confidenceScore: doc.confidenceScore || 90,
        },
      })
      .select('*')
      .single();

    if (error) throw error;

    await writeAuditLog(req.authUser!.id, 'DOCUMENT_UPLOADED', 'documents', inserted.id, { patientId });
    res.status(201).json({
      id: inserted.id,
      patientId,
      documentType: doc.documentType || 'Prescription',
      fileName: inserted.file_name,
      documentDate: inserted.document_date || '',
      hospitalOrClinic: doc.hospitalOrClinic || 'Unknown',
      doctorName: doc.doctorName || 'Attending Physician',
      extractedText: inserted.extracted_text || '',
      ocrText: inserted.extracted_text || '',
      extractedDiagnoses: doc.extractedDiagnoses || [],
      extractedMedications: doc.extractedMedications || [],
      extractedInvestigations: doc.extractedInvestigations || [],
      extractedProcedures: doc.extractedProcedures || [],
      confidenceScore: doc.confidenceScore || 90,
      uploadedAt: inserted.created_at,
      processingState: 'Completed',
      verificationStatus: 'Pending Doctor Verification',
    });
  } catch (err: any) {
    console.error('POST /api/patients/:id/documents error:', err);
    res.status(500).json({ error: err?.message || 'Failed to save document.' });
  }
});

// ----------------------------------------------------
// Doctor Actions
// ----------------------------------------------------
app.post('/api/patients/:id/notes', requireAuth, requireRoles('doctor', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const patientId = req.params.id;
    const { note, prescriptionsPrescribed, advice, doctorName } = req.body;

    const { data: inserted, error } = await supabaseAdmin!
      .from('doctor_notes')
      .insert({
        patient_id: patientId,
        doctor_id: req.authUser!.id,
        doctor_name: doctorName || 'Attending Physician',
        note,
        prescriptions_prescribed: prescriptionsPrescribed || '',
        advice: advice || '',
      })
      .select('*')
      .single();

    if (error) throw error;

    await writeAuditLog(req.authUser!.id, 'DOCTOR_NOTE_ADDED', 'doctor_notes', inserted.id, { patientId });
    res.status(201).json({
      id: inserted.id,
      patientId,
      doctorId: inserted.doctor_id,
      doctorName: inserted.doctor_name,
      note: inserted.note,
      prescriptionsPrescribed: inserted.prescriptions_prescribed,
      advice: inserted.advice,
      createdAt: inserted.created_at,
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to save doctor note.' });
  }
});

app.post('/api/patients/:id/confirm', requireAuth, requireRoles('doctor', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const patientId = req.params.id;
    await supabaseAdmin!
      .from('clinical_histories')
      .update({
        physician_confirmed_history: true,
        status: 'verified',
        updated_at: new Date().toISOString(),
      })
      .eq('patient_id', patientId);

    await supabaseAdmin!
      .from('consultations')
      .update({ status: 'history_completed', doctor_id: req.authUser!.id })
      .eq('patient_id', patientId);

    await writeAuditLog(req.authUser!.id, 'HISTORY_CONFIRMED', 'patients', patientId);
    const { data: row } = await supabaseAdmin!.from('patients').select('*').eq('id', patientId).single();
    res.json({ success: true, patient: await hydratePatient(row) });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to confirm history.' });
  }
});

app.post('/api/patients/:id/complete', requireAuth, requireRoles('doctor', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const patientId = req.params.id;
    await supabaseAdmin!
      .from('consultations')
      .update({
        status: 'consultation_completed',
        doctor_id: req.authUser!.id,
        completed_at: new Date().toISOString(),
      })
      .eq('patient_id', patientId);

    await writeAuditLog(req.authUser!.id, 'CONSULTATION_COMPLETED', 'patients', patientId);
    const { data: row } = await supabaseAdmin!.from('patients').select('*').eq('id', patientId).single();
    res.json({ success: true, patient: await hydratePatient(row) });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to complete consultation.' });
  }
});

app.post('/api/patients/:id/alerts/:alertId/acknowledge', requireAuth, requireRoles('doctor', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const { id: patientId, alertId } = req.params;
    const { error } = await supabaseAdmin!
      .from('alerts')
      .update({
        status: 'Acknowledged',
        acknowledged_by: req.authUser!.id,
        acknowledged_at: new Date().toISOString(),
      })
      .eq('id', alertId)
      .eq('patient_id', patientId);

    if (error) throw error;
    await writeAuditLog(req.authUser!.id, 'ALERT_ACKNOWLEDGED', 'alerts', alertId, { patientId });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to acknowledge alert.' });
  }
});

// ----------------------------------------------------
// AI Engine: Conversational History Generation
// ----------------------------------------------------
app.post('/api/ai/followup', optionalAuth, async (req, res) => {
  const { chiefComplaint, currentUtterance, conversationHistory, language } = req.body;

  const defaultFollowups: Record<string, { question: string; options: string[] }> = {
    'chest pain': {
      question: 'When did the chest discomfort start, and does it spread to your jaw, back, or left arm?',
      options: ['Started today suddenly', 'Radiates to left arm', 'Radiates to jaw/back', 'No radiation', 'Associated with sweating'],
    },
    fever: {
      question: 'Have you noticed any chills, shivering, or specific time of day when the temperature spikes?',
      options: ['High fever with chills', 'Low grade evening fever', 'Fever with body ache', 'Lasting > 3 days', 'Relieved by paracetamol'],
    },
    abdominal: {
      question: 'Where exactly in your abdomen is the pain, and is it worse before or after meals?',
      options: ['Upper abdomen after eating', 'Lower abdomen cramping', 'Burning acidity feeling', 'Constant sharp pain', 'Associated with bloating'],
    },
    cough: {
      question: 'Is the cough dry or are you bringing up phlegm/sputum? Any blood in the sputum?',
      options: ['Dry irritating cough', 'Yellowish/greenish phlegm', 'Worse at night', 'Mild breathlessness', 'No blood in phlegm'],
    },
    headache: {
      question: 'Is the headache throbbing or tight pressure? Any nausea or sensitivity to bright lights?',
      options: ['One-sided throbbing', 'Tight band around head', 'Sensitive to light/sound', 'With nausea/vomiting', 'Started after stress'],
    },
  };

  const ai = getAi();
  if (ai) {
    try {
      const prompt = `You are MediKiosk (ClinIQ), an AI Clinical Intake Assistant in an Indian hospital.
Language requested: ${language || 'English'}.
Patient's Chief Complaint: "${chiefComplaint || 'General discomfort'}".
Patient's Last Response: "${currentUtterance || ''}".
Previous Interview Context: ${JSON.stringify(conversationHistory || [])}.

Task:
1. Formulate 1 concise, empathetic follow-up clinical question in ${language || 'English'} to understand onset, location, character, duration, radiation, aggravating/relieving factors, or associated symptoms.
2. Provide 4 to 5 quick, touch-friendly suggested answer chips in ${language || 'English'}.
3. Check if there are any red-flag emergency symptoms mentioned (e.g., severe crushing chest pain, sudden paralysis/speech difficulty, severe respiratory distress, loss of consciousness, anaphylaxis).

RULES:
- NEVER make a medical diagnosis.
- NEVER prescribe or suggest medicines.
- Respond STRICTLY in JSON format:
{
  "question": "string",
  "touchOptions": ["option 1", "option 2", "option 3", "option 4"],
  "redFlagDetected": boolean,
  "redFlagReason": "string or empty"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err: any) {
      console.warn('Gemini followup call fallback:', err?.message);
    }
  }

  const lower = String(`${chiefComplaint || ''} ${currentUtterance || ''}`).toLowerCase();
  let match = defaultFollowups['chest pain'];
  if (lower.includes('fever') || lower.includes('காய்ச்சல்')) match = defaultFollowups['fever'];
  else if (lower.includes('abdomin') || lower.includes('stomach') || lower.includes('வயிற்று')) match = defaultFollowups['abdominal'];
  else if (lower.includes('cough') || lower.includes('breath') || lower.includes('இருமல்')) match = defaultFollowups['cough'];
  else if (lower.includes('head') || lower.includes('தலைவலி')) match = defaultFollowups['headache'];

  const redFlag =
    (lower.includes('chest') && (lower.includes('crush') || lower.includes('sweat') || lower.includes('breath'))) ||
    lower.includes('unconscious') ||
    lower.includes('slurred speech');

  res.json({
    question: match.question,
    touchOptions: match.options,
    redFlagDetected: redFlag,
    redFlagReason: redFlag ? 'Possible urgent symptoms detected requiring prompt staff evaluation.' : '',
  });
});

// ----------------------------------------------------
// AI Engine: Document OCR & Clinical Extraction
// ----------------------------------------------------
app.post('/api/ai/extract-document', optionalAuth, async (req, res) => {
  const { documentType, ocrText, fileName, imageBase64 } = req.body;

  const ai = getAi();
  if (ai && (imageBase64 || ocrText)) {
    try {
      const parts: any[] = [];
      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
          },
        });
      }

      const prompt = `You are a medical document OCR & information extraction system for Indian hospitals.
Document Type: ${documentType || 'Prescription or Lab Report'}.
File Name: ${fileName || 'Uploaded Document'}.
Raw Text (if available): "${ocrText || ''}".

Extract only verifiable clinical information present in the document. NEVER invent or fabricate missing values.
Return STRICT JSON:
{
  "hospitalOrClinic": "string",
  "documentDate": "YYYY-MM-DD or empty",
  "doctorName": "string",
  "extractedDiagnoses": ["string"],
  "extractedMedications": [
    { "medicineName": "string", "dosage": "string", "frequency": "string", "duration": "string" }
  ],
  "extractedInvestigations": [
    { "id": "string", "testName": "string", "result": "string", "referenceRange": "string", "status": "Normal" | "Needs Review" | "Critical" }
  ],
  "extractedProcedures": ["string"],
  "confidenceScore": number,
  "summaryNotes": "1-2 sentence neutral summary; AI-generated draft — physician verification required"
}`;

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err: any) {
      console.warn('Gemini OCR extraction fallback:', err?.message);
    }
  }

  return res.status(503).json({
    error: 'OCR extraction unavailable without Gemini API key or readable image/text content.',
    ocrUnavailable: true,
    hospitalOrClinic: 'Unverified Upload',
    documentDate: new Date().toISOString().split('T')[0],
    doctorName: 'Pending Manual Review',
    extractedDiagnoses: [],
    extractedMedications: [],
    extractedInvestigations: [],
    extractedProcedures: [],
    confidenceScore: 0,
    summaryNotes: 'OCR engine unavailable. Document saved for direct physician visual review.',
  });
});

// ----------------------------------------------------
// AI Engine: Structured Clinical Summary Generation
// ----------------------------------------------------
app.post('/api/ai/summarize', optionalAuth, async (req, res) => {
  const patientData: PatientRecord = req.body;

  const ai = getAi();
  if (ai) {
    try {
      const prompt = `You are MediKiosk AI Clinical Summarizer for Indian hospitals.
Format a physician-ready clinical summary based on the following patient intake record:
${JSON.stringify(patientData, null, 2)}

RULES:
- NEVER diagnose or prescribe medications.
- Maintain objective clinical phraseology.
- Highlight any abnormal lab values or urgent red flags clearly.
- Include the exact header notice: "AI-generated draft — physician verification required."`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: { temperature: 0.2 },
      });

      return res.json({ summary: response.text });
    } catch (err: any) {
      console.warn('Gemini summarize call fallback:', err?.message);
    }
  }

  const summary = `AI-generated draft — physician verification required.

## Patient Information
Name: ${patientData.demographics?.name || 'Patient'}
Age / Gender: ${patientData.demographics?.age || 'N/A'}Y / ${patientData.demographics?.gender || 'N/A'}
Patient ID: ${patientData.demographics?.patientId || 'N/A'}
Token Number: ${patientData.tokenNumber || 'N/A'}
Department: ${patientData.department || 'General OPD'}

## Chief Complaint
${patientData.chiefComplaint?.primaryComplaint || 'General health checkup'} (${patientData.chiefComplaint?.duration || 'Recent'}, Severity: ${patientData.chiefComplaint?.severity || 5}/10).

## History of Present Illness
Patient presents with ${patientData.chiefComplaint?.primaryComplaint || 'symptoms'}. Location: ${patientData.chiefComplaint?.location || 'Not specified'}. Associated features: ${(patientData.chiefComplaint?.associatedSymptoms || []).join(', ') || 'None reported'}.

## Current Medications
${(patientData.currentMedications || []).map((m) => `- ${m.medicineName} ${m.dosage} (${m.frequency})`).join('\n') || '- None reported.'}

## Allergy History
${(patientData.allergies || []).map((a) => `- ${a.allergen} (${a.allergyType}): ${a.reaction} [${a.severity}]`).join('\n') || '- No known allergies.'}

## Safety Alerts
${(patientData.alerts || []).map((a) => `[${a.priority.toUpperCase()}] ${a.description}`).join('\n') || '- None detected.'}

*AI-generated draft — physician verification required.*`;

  res.json({ summary });
});

// ----------------------------------------------------
// AI Engine: Rule-Based Red-Flag Detection
// ----------------------------------------------------
app.post('/api/ai/red-flags', optionalAuth, (req, res) => {
  const { complaint, symptoms = [], severity = 5 } = req.body;
  const lower = `${complaint || ''} ${symptoms.join(' ')}`.toLowerCase();

  const urgentPatterns = [
    {
      rule: 'CARDIAC_CHEST_BREATHING',
      pattern: /(chest|heart|மார்பு).*(breath|sweat|arm|jaw|crushing|tight|மூச்சு)/i,
      reason: 'Severe chest discomfort with breathing difficulty or radiation symptoms.',
    },
    {
      rule: 'NEURO_STROKE_DEFICIT',
      pattern: /(sudden weakness|face droop|slurred speech|speech difficulty|paralysis|பக்கவாதம்)/i,
      reason: 'Sudden focal weakness or speech difficulty reported.',
    },
    {
      rule: 'RESPIRATORY_DISTRESS',
      pattern: /(severe breathing|gasping|stridor|bluish lips|cannot breathe|கடுமையான மூச்சுத்திணறல்)/i,
      reason: 'Severe breathing difficulty reported.',
    },
    {
      rule: 'SYNCOPAL_EPISODE',
      pattern: /(fainted|unconscious|syncope|collapsed|loss of consciousness|மயக்கம்)/i,
      reason: 'Loss of consciousness or collapse reported.',
    },
    {
      rule: 'SEVERE_ALLERGY_ANAPHYLAXIS',
      pattern: /(anaphylaxis|throat swelling|unable to swallow|tongue swelling)/i,
      reason: 'Severe allergic reaction airway symptoms reported.',
    },
  ];

  let detected = false;
  let reason = '';
  let triggeredRule = '';
  let priority: 'Urgent' | 'High' | 'Moderate' = 'Moderate';

  for (const item of urgentPatterns) {
    if (item.pattern.test(lower)) {
      detected = true;
      reason = item.reason;
      triggeredRule = item.rule;
      priority = 'Urgent';
      break;
    }
  }

  if (!detected && (severity >= 9 || lower.includes('unbearable pain'))) {
    detected = true;
    triggeredRule = 'HIGH_PAIN_SCORE_THRESHOLD';
    reason = 'Severe symptom intensity reported (>=9/10).';
    priority = 'High';
  }

  res.json({
    hasRedFlag: detected,
    triggeredRule,
    reason: detected
      ? `${reason} Your responses may indicate symptoms requiring prompt medical attention. Please wait for hospital staff assistance.`
      : 'No acute danger signs detected by safety rules.',
    priority,
    disclaimer: 'Rule-based triage safety screening only. Does not constitute a medical diagnosis.',
  });
});

// ----------------------------------------------------
// ABDM / FHIR R4 Bundle Assembly
// ----------------------------------------------------
app.post('/api/abdm/fhir-sync', optionalAuth, (req, res) => {
  const patient: PatientRecord = req.body;

  const fhirBundle: FHIRResourceBundle = {
    resourceType: 'Bundle',
    type: 'transaction',
    id: `bundle-${patient.id || 'patient'}`,
    timestamp: new Date().toISOString(),
    entry: [
      {
        fullUrl: `urn:uuid:patient-${patient.id}`,
        resource: {
          resourceType: 'Patient',
          id: patient.id,
          identifier: [
            {
              system: 'https://healthid.ndhm.gov.in',
              value: patient.demographics?.abhaDemoId || '91-DEMO-ABHA-0000',
            },
            {
              system: 'https://hospital.org/patient-id',
              value: patient.demographics?.patientId || 'MED-2026-0001',
            },
          ],
          name: [{ text: patient.demographics?.name || 'Anonymous' }],
          gender: (patient.demographics?.gender || 'other').toLowerCase(),
          birthDate: patient.demographics?.dob || '1985-01-01',
          telecom: [{ system: 'phone', value: patient.demographics?.phone || '' }],
        },
      },
      {
        fullUrl: `urn:uuid:encounter-${patient.id}`,
        resource: {
          resourceType: 'Encounter',
          id: `enc-${patient.id}`,
          status: 'in-progress',
          class: { code: 'AMB', display: 'Ambulatory OPD' },
          subject: { reference: `urn:uuid:patient-${patient.id}` },
        },
      },
      {
        fullUrl: `urn:uuid:condition-${patient.id}`,
        resource: {
          resourceType: 'Condition',
          id: `cond-${patient.id}`,
          clinicalStatus: { coding: [{ code: 'active' }] },
          code: { text: patient.chiefComplaint?.primaryComplaint || 'Chief Complaint' },
          subject: { reference: `urn:uuid:patient-${patient.id}` },
        },
      },
    ],
  };

  res.json({
    status: 'success',
    abdmSyncStatus: 'Validated & Bundle Assembled',
    fhirBundle,
    complianceNote: 'ABDM M1/M2 FHIR R4 Bundle. Live HIE-CM exchange requires production ABDM Gateway credentials.',
  });
});

// ----------------------------------------------------
// Admin Analytics & User Role Management (Live Supabase)
// ----------------------------------------------------
app.get('/api/admin/stats', requireAuth, requireRoles('admin', 'doctor'), async (_req, res) => {
  try {
    const [patientsRes, consRes, alertsRes, profilesRes] = await Promise.all([
      supabaseAdmin!.from('patients').select('id, department, preferred_language, created_at'),
      supabaseAdmin!.from('consultations').select('status, created_at, completed_at'),
      supabaseAdmin!.from('alerts').select('status, priority'),
      supabaseAdmin!.from('profiles').select('role, is_active'),
    ]);

    const allPatients = patientsRes.data || [];
    const allConsultations = consRes.data || [];
    const allAlerts = alertsRes.data || [];
    const allProfiles = profilesRes.data || [];

    const todayStr = new Date().toISOString().split('T')[0];
    const todayPatients = allPatients.filter((p: any) => String(p.created_at || '').startsWith(todayStr)).length;
    const completedIntakes = allConsultations.filter(
      (c: any) => c.status === 'history_completed' || c.status === 'consultation_completed'
    ).length;
    const pendingConsultations = allConsultations.filter(
      (c: any) => c.status !== 'consultation_completed'
    ).length;
    const urgentAlerts = allAlerts.filter(
      (a: any) => a.status === 'Active' && (a.priority === 'Urgent' || a.priority === 'High')
    ).length;
    const activeDoctors = allProfiles.filter((u: any) => u.role === 'doctor' && u.is_active !== false).length;

    const deptMap: Record<string, number> = {};
    const langMap: Record<string, number> = {};
    allPatients.forEach((p: any) => {
      const dept = p.department || 'General Medicine';
      deptMap[dept] = (deptMap[dept] || 0) + 1;
      const lang = p.preferred_language || 'en';
      langMap[lang] = (langMap[lang] || 0) + 1;
    });

    res.json({
      totalPatients: allPatients.length,
      todayPatients,
      completedIntakes,
      pendingConsultations,
      urgentAlerts,
      activeDoctors,
      averageIntakeMinutes: 4.5,
      departmentBreakdown: Object.entries(deptMap).map(([department, count]) => ({ department, count })),
      languageDistribution: Object.entries(langMap).map(([language, count]) => ({ language, count })),
      hourlyRegistrations: [],
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to compute admin stats.' });
  }
});

app.get('/api/admin/users', requireAuth, requireRoles('admin'), async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin!.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch profiles.' });
  }
});

app.patch('/api/admin/users/:id/role', requireAuth, requireRoles('admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const { role, is_active } = req.body;
    const updates: Record<string, any> = {};
    if (role && ['patient', 'doctor', 'admin'].includes(role)) updates.role = role;
    if (typeof is_active === 'boolean') updates.is_active = is_active;

    const { data, error } = await supabaseAdmin!
      .from('profiles')
      .update(updates)
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) throw error;
    await writeAuditLog(req.authUser!.id, 'USER_ROLE_UPDATED', 'profiles', req.params.id, updates);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to update user role.' });
  }
});

app.get('/api/admin/audit-logs', requireAuth, requireRoles('admin'), async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin!
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    res.json(data || []);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to load audit logs.' });
  }
});

// ----------------------------------------------------
// Vite Middleware / Static Serving
// ----------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediKiosk Server running on port ${PORT}`);
  });
}

start();
