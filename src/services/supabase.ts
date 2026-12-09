import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_PATIENTS } from '../data/mockData';

// Environment variables
const env = (import.meta as any).env || {};
const supabaseUrl = String(env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = String(env.VITE_SUPABASE_ANON_KEY || '').trim();

function isValidSupabaseHttpUrl(url: string): boolean {
  if (!url || url.includes('xyzcompany') || url.includes('your-project')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(
  isValidSupabaseHttpUrl(supabaseUrl) &&
  supabaseAnonKey.length > 20
);

// --------------------------------------------------------------------------
// Local In-Browser Persistent Storage Engine (Simulated Supabase PostgreSQL)
// Ensures the application works out-of-the-box with identical tables & schemas
// while allowing one-click migration or seamless live connection to Supabase.
// --------------------------------------------------------------------------

class LocalStorageDB {
  private getStore<T>(key: string, defaultValue: T[]): T[] {
    try {
      const data = localStorage.getItem(`cliniq_${key}`);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(`Error reading cliniq_${key} from localStorage`, e);
    }
    return defaultValue;
  }

  private setStore<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(`cliniq_${key}`, JSON.stringify(data));
      // Notify listeners for simulated realtime
      window.dispatchEvent(new CustomEvent(`cliniq_db_${key}`, { detail: data }));
    } catch (e) {
      console.warn(`Error saving cliniq_${key} to localStorage`, e);
    }
  }

  // Pre-seed tables from INITIAL_PATIENTS if empty
  public init() {
    const existingPatients = this.getStore('patients', []);
    if (existingPatients.length === 0) {
      this.seedInitialData();
    }
  }

  public seedInitialData() {
    const patientRows: any[] = [];
    const consentRows: any[] = [];
    const historyRows: any[] = [];
    const documentRows: any[] = [];
    const medicationRows: any[] = [];
    const investigationRows: any[] = [];
    const alertRows: any[] = [];
    const consultationRows: any[] = [];
    const doctorNoteRows: any[] = [];
    const auditRows: any[] = [];

    INITIAL_PATIENTS.forEach((p, idx) => {
      const patientId = p.id;
      const patientCode = `CLIN-${1000 + idx * 47}`;

      patientRows.push({
        id: patientId,
        patient_code: patientCode,
        name: p.demographics.name,
        age: p.demographics.age,
        date_of_birth: p.demographics.dob || '1985-05-12',
        gender: p.demographics.gender,
        phone: p.demographics.phone,
        preferred_language: p.preferredLanguage || 'en',
        department: p.department,
        demo_abha_id: p.demographics.abhaDemoId,
        created_at: p.createdAt || new Date().toISOString(),
        updated_at: p.updatedAt || new Date().toISOString(),
      });

      consentRows.push({
        id: `cs-${patientId}`,
        patient_id: patientId,
        consent_given: p.consentGiven ?? true,
        consent_version: 'v1.0-ABDM-PlainLanguage',
        consent_timestamp: p.consent?.consentTimestamp || new Date().toISOString(),
        created_at: p.createdAt || new Date().toISOString(),
      });

      historyRows.push({
        id: `hist-${patientId}`,
        patient_id: patientId,
        chief_complaint: p.chiefComplaint?.primaryComplaint || 'Routine Evaluation',
        duration: p.chiefComplaint?.duration || '1 day',
        severity: p.chiefComplaint?.severity || 5,
        history_present_illness: `Patient reports ${p.chiefComplaint?.primaryComplaint || 'symptoms'} for ${p.chiefComplaint?.duration || '1 day'}.`,
        past_medical_history: p.pastMedicalHistory || [],
        past_surgical_history: p.pastSurgicalHistory || [],
        drug_history: p.currentMedications || [],
        allergy_history: p.allergies || [],
        family_history: p.familyHistory || [],
        personal_history: p.personalHistory || {},
        review_of_systems: p.reviewOfSystems || {},
        ayush_history: p.ayushHistory || {},
        status: p.status === 'Consultation Completed' ? 'verified' : p.status === 'History Completed' ? 'completed' : 'in_progress',
        created_at: p.createdAt || new Date().toISOString(),
        updated_at: p.updatedAt || new Date().toISOString(),
      });

      // Consultations
      consultationRows.push({
        id: `cons-${patientId}`,
        patient_id: patientId,
        doctor_id: p.assignedDoctorId || 'DOC-CAR-01',
        department: p.department,
        token_number: p.tokenNumber,
        status: (p.status === 'Waiting' ? 'waiting' :
                p.status === 'History Completed' ? 'history_completed' :
                p.status === 'Urgent' ? 'urgent' :
                p.status === 'Consultation Completed' ? 'consultation_completed' : 'needs_review'),
        created_at: p.createdAt || new Date().toISOString(),
        completed_at: p.status === 'Consultation Completed' ? new Date().toISOString() : null,
      });

      // Alerts
      if (p.alerts && p.alerts.length > 0) {
        p.alerts.forEach((alt, altIdx) => {
          alertRows.push({
            id: alt.id || `alt-${patientId}-${altIdx}`,
            patient_id: patientId,
            alert_type: alt.alertType || 'Clinical Safety Red Flag',
            description: alt.description,
            priority: alt.priority,
            status: alt.status,
            created_at: alt.detectedAt || new Date().toISOString(),
          });
        });
      }

      // Documents, Medications, Investigations
      if (p.documents && p.documents.length > 0) {
        p.documents.forEach((doc, docIdx) => {
          const docId = doc.id || `doc-${patientId}-${docIdx}`;
          documentRows.push({
            id: docId,
            patient_id: patientId,
            document_type: doc.documentType.toLowerCase().replace(' ', '_'),
            file_name: doc.fileName,
            storage_path: `medical-documents/${patientId}/${doc.fileName}`,
            document_date: doc.documentDate,
            processing_status: 'completed',
            extracted_text: doc.ocrText || '',
            extracted_data: {
              hospital: doc.hospitalOrClinic,
              doctor: doc.doctorName,
              procedures: doc.extractedProcedures,
            },
            created_at: doc.uploadedAt || new Date().toISOString(),
          });

          if (doc.extractedMedications) {
            doc.extractedMedications.forEach((med, mIdx) => {
              medicationRows.push({
                id: `med-${patientId}-${docIdx}-${mIdx}`,
                patient_id: patientId,
                medicine_name: med.medicineName,
                dosage: med.dosage,
                frequency: med.frequency,
                source_document_id: docId,
                verification_status: 'verified',
                created_at: doc.uploadedAt || new Date().toISOString(),
              });
            });
          }

          if (doc.extractedInvestigations) {
            doc.extractedInvestigations.forEach((inv, iIdx) => {
              investigationRows.push({
                id: `inv-${patientId}-${docIdx}-${iIdx}`,
                patient_id: patientId,
                test_name: inv.testName,
                result: inv.result,
                unit: inv.result.split(' ')[1] || '',
                reference_range: inv.referenceRange,
                status: inv.status,
                source_document_id: docId,
                created_at: doc.uploadedAt || new Date().toISOString(),
              });
            });
          }
        });
      }

      // Doctor notes
      if (p.doctorNotes && p.doctorNotes.length > 0) {
        p.doctorNotes.forEach((dn, dnIdx) => {
          doctorNoteRows.push({
            id: dn.id || `dn-${patientId}-${dnIdx}`,
            patient_id: patientId,
            doctor_id: dn.doctorId || 'DOC-01',
            note: dn.note,
            created_at: dn.createdAt || new Date().toISOString(),
          });
        });
      }
    });

    // Default profiles
    const profileRows = [
      {
        id: 'prof-doc-1',
        user_id: 'user-doc-1',
        full_name: 'Dr. Neha Sharma, MD (Cardiology)',
        role: 'doctor',
        phone: '+91 98450 11223',
        language: 'en',
        created_at: new Date().toISOString(),
      },
      {
        id: 'prof-admin-1',
        user_id: 'user-admin-1',
        full_name: 'Hospital Administration (OPD Ops)',
        role: 'admin',
        phone: '+91 98450 99887',
        language: 'en',
        created_at: new Date().toISOString(),
      },
      {
        id: 'prof-pat-1',
        user_id: 'pat-1',
        full_name: 'Ravi Kumar',
        role: 'patient',
        phone: '+91 98451 23456',
        language: 'hi',
        patient_code: 'CLIN-1000',
        created_at: new Date().toISOString(),
      }
    ];

    // Audit logs
    auditRows.push({
      id: 'aud-1',
      user_id: 'system',
      action: 'SYSTEM_INITIALIZED',
      entity_type: 'system',
      entity_id: 'cliniq-kiosk-opd',
      created_at: new Date().toISOString(),
    });

    this.setStore('patients', patientRows);
    this.setStore('consent_records', consentRows);
    this.setStore('clinical_histories', historyRows);
    this.setStore('history_answers', []);
    this.setStore('documents', documentRows);
    this.setStore('medications', medicationRows);
    this.setStore('investigations', investigationRows);
    this.setStore('alerts', alertRows);
    this.setStore('consultations', consultationRows);
    this.setStore('doctor_notes', doctorNoteRows);
    this.setStore('audit_logs', auditRows);
    this.setStore('profiles', profileRows);
  }

  public query(table: string) {
    const records = this.getStore(table, []);
    return {
      select: () => {
        let filtered = [...records];
        const chain = {
          eq: (col: string, val: any) => {
            filtered = filtered.filter((r: any) => r[col] === val);
            return chain;
          },
          order: (col: string, { ascending = true }: { ascending?: boolean } = {}) => {
            filtered.sort((a: any, b: any) => {
              if (a[col] < b[col]) return ascending ? -1 : 1;
              if (a[col] > b[col]) return ascending ? 1 : -1;
              return 0;
            });
            return chain;
          },
          single: async () => ({ data: filtered[0] || null, error: null }),
          then: (resolve: any) => resolve({ data: filtered, error: null }),
        };
        return chain;
      },
      insert: async (rows: any | any[]) => {
        const list = Array.isArray(rows) ? rows : [rows];
        const current = this.getStore(table, []);
        const inserted = list.map(r => ({
          id: r.id || `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          created_at: r.created_at || new Date().toISOString(),
          ...r,
        }));
        this.setStore(table, [...inserted, ...current]);
        return { data: inserted, error: null };
      },
      update: (updates: any) => ({
        eq: async (col: string, val: any) => {
          const current = this.getStore(table, []);
          let updatedItem: any = null;
          const next = current.map((item: any) => {
            if (item[col] === val) {
              updatedItem = { ...item, ...updates, updated_at: new Date().toISOString() };
              return updatedItem;
            }
            return item;
          });
          this.setStore(table, next);
          return { data: updatedItem, error: null };
        },
      }),
      delete: () => ({
        eq: async (col: string, val: any) => {
          const current = this.getStore(table, []);
          const next = current.filter((item: any) => item[col] !== val);
          this.setStore(table, next);
          return { data: true, error: null };
        },
      }),
    };
  }

  public getRecords(table: string) {
    return this.getStore(table, []);
  }

  public setRecords(table: string, data: any[]) {
    this.setStore(table, data);
  }
}

export const localDB = new LocalStorageDB();
localDB.init();

// Real Supabase Client or Fallback Local Client
export const supabase: any = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : {
      from: (table: string) => localDB.query(table),
      auth: {
        getSession: async () => {
          const session = localStorage.getItem('cliniq_auth_session');
          return { data: { session: session ? JSON.parse(session) : null }, error: null };
        },
        signInWithPassword: async ({ email, password }: any) => {
          const profiles = localDB.getRecords('profiles');
          const isDoctor = email.toLowerCase().includes('doc') || email.toLowerCase().includes('sharma');
          const isAdmin = email.toLowerCase().includes('admin');
          const role = isAdmin ? 'admin' : isDoctor ? 'doctor' : 'patient';
          const name = isAdmin ? 'Hospital Admin' : isDoctor ? 'Dr. Neha Sharma, MD' : 'Demo Patient';

          const session = {
            user: {
              id: `user-${role}-${Date.now()}`,
              email,
              role,
            },
            profile: {
              id: `prof-${role}`,
              full_name: name,
              role,
              email,
            },
          };
          localStorage.setItem('cliniq_auth_session', JSON.stringify(session));
          window.dispatchEvent(new CustomEvent('cliniq_auth_change', { detail: session }));
          return { data: { session, user: session.user }, error: null };
        },
        signOut: async () => {
          localStorage.removeItem('cliniq_auth_session');
          window.dispatchEvent(new CustomEvent('cliniq_auth_change', { detail: null }));
          return { error: null };
        },
        onAuthStateChange: (callback: any) => {
          const handler = (e: any) => callback(e.detail ? 'SIGNED_IN' : 'SIGNED_OUT', e.detail);
          window.addEventListener('cliniq_auth_change', handler);
          return {
            data: {
              subscription: {
                unsubscribe: () => window.removeEventListener('cliniq_auth_change', handler),
              },
            },
          };
        },
      },
      storage: {
        from: (bucket: string) => ({
          upload: async (path: string, file: Blob | File) => {
            const fileUrl = URL.createObjectURL(file);
            return { data: { path, fullPath: `${bucket}/${path}`, url: fileUrl }, error: null };
          },
          getPublicUrl: (path: string) => ({
            data: { publicUrl: path.startsWith('blob:') || path.startsWith('data:') ? path : `https://cliniq.hospital/storage/v1/object/public/${bucket}/${path}` },
          }),
        }),
      },
      channel: (name: string) => ({
        on: () => ({
          subscribe: () => ({
            unsubscribe: () => {},
          }),
        }),
      }),
    };
