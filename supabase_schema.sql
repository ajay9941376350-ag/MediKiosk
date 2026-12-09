-- ==============================================================================
-- MediKiosk (ClinIQ) — Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('patient', 'doctor', 'admin')),
    department TEXT DEFAULT 'General Medicine',
    phone TEXT,
    language TEXT DEFAULT 'en',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PATIENTS
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    patient_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    age INTEGER,
    date_of_birth DATE,
    gender TEXT,
    phone TEXT,
    address TEXT,
    preferred_language TEXT DEFAULT 'en',
    department TEXT DEFAULT 'General Medicine',
    demo_abha_id TEXT,
    is_existing_patient BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CONSENT RECORDS
CREATE TABLE IF NOT EXISTS consent_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    consent_given BOOLEAN DEFAULT FALSE,
    consent_version TEXT DEFAULT 'v1.0-ABDM-PlainLanguage',
    consent_timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CLINICAL HISTORIES
CREATE TABLE IF NOT EXISTS clinical_histories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID UNIQUE NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    chief_complaint TEXT,
    duration TEXT,
    severity INTEGER CHECK (severity BETWEEN 1 AND 10),
    history_present_illness TEXT,
    past_medical_history JSONB DEFAULT '[]'::jsonb,
    past_surgical_history JSONB DEFAULT '[]'::jsonb,
    drug_history JSONB DEFAULT '[]'::jsonb,
    allergy_history JSONB DEFAULT '[]'::jsonb,
    family_history JSONB DEFAULT '[]'::jsonb,
    personal_history JSONB DEFAULT '{}'::jsonb,
    review_of_systems JSONB DEFAULT '{}'::jsonb,
    ayush_history JSONB DEFAULT '{}'::jsonb,
    ai_generated_summary TEXT,
    physician_confirmed_history BOOLEAN DEFAULT FALSE,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed', 'verified')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. HISTORY ANSWERS
CREATE TABLE IF NOT EXISTS history_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    input_method TEXT NOT NULL CHECK (input_method IN ('voice', 'touch', 'text')),
    language TEXT DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. DOCUMENTS
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL CHECK (document_type IN ('prescription', 'lab_report', 'discharge_summary', 'imaging_report', 'other')),
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    document_date DATE,
    processing_status TEXT NOT NULL DEFAULT 'uploaded' CHECK (processing_status IN ('uploaded', 'processing', 'completed', 'failed', 'needs_review')),
    extracted_text TEXT,
    extracted_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. MEDICATIONS
CREATE TABLE IF NOT EXISTS medications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    medicine_name TEXT NOT NULL,
    dosage TEXT,
    frequency TEXT,
    duration TEXT,
    source_document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    verification_status TEXT DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. INVESTIGATIONS
CREATE TABLE IF NOT EXISTS investigations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    test_name TEXT NOT NULL,
    result TEXT NOT NULL,
    unit TEXT,
    reference_range TEXT,
    status TEXT DEFAULT 'Normal' CHECK (status IN ('Normal', 'Needs Review', 'Critical')),
    source_document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ALERTS
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    alert_type TEXT NOT NULL,
    description TEXT NOT NULL,
    triggered_rule TEXT,
    priority TEXT NOT NULL CHECK (priority IN ('Urgent', 'High', 'Moderate', 'Low')),
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Resolved', 'Acknowledged')),
    acknowledged_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    acknowledged_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CONSULTATIONS
CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID UNIQUE NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id TEXT,
    department TEXT NOT NULL DEFAULT 'General Medicine',
    token_number TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'history_in_progress', 'history_completed', 'needs_review', 'urgent', 'consultation_completed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 11. DOCTOR NOTES
CREATE TABLE IF NOT EXISTS doctor_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id TEXT NOT NULL,
    doctor_name TEXT,
    note TEXT NOT NULL,
    prescriptions_prescribed TEXT,
    advice TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_patients_code ON patients(patient_code);
CREATE INDEX IF NOT EXISTS idx_patients_user ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_patient ON consultations(patient_id);
CREATE INDEX IF NOT EXISTS idx_alerts_status_priority ON alerts(status, priority);
CREATE INDEX IF NOT EXISTS idx_documents_patient ON documents(patient_id);
CREATE INDEX IF NOT EXISTS idx_history_answers_patient ON history_answers(patient_id);
CREATE INDEX IF NOT EXISTS idx_clinical_histories_patient ON clinical_histories(patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_patient ON audit_logs(entity_id);

-- PRIVATE STORAGE BUCKET FOR MEDICAL DOCUMENTS
INSERT INTO storage.buckets (id, name, public)
VALUES ('medical-documents', 'medical-documents', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- HELPER FUNCTION FOR ROLE-BASED ACCESS CONTROL
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$;

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE history_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigations ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Users read own profile or staff read all"
  ON profiles FOR SELECT
  USING (user_id = auth.uid() OR public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Users insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (user_id = auth.uid() AND role = 'patient');

CREATE POLICY "Admins manage all profiles"
  ON profiles FOR ALL
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

-- PATIENTS POLICIES
CREATE POLICY "Patients view own record or clinical staff view all"
  ON patients FOR SELECT
  USING (user_id = auth.uid() OR public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Authenticated patient creates own record or staff creates"
  ON patients FOR INSERT
  WITH CHECK (user_id = auth.uid() OR public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Patients update own record or staff update"
  ON patients FOR UPDATE
  USING (user_id = auth.uid() OR public.get_user_role() IN ('doctor', 'admin'))
  WITH CHECK (user_id = auth.uid() OR public.get_user_role() IN ('doctor', 'admin'));

-- CHILD TABLES SCOPED BY PATIENT OWNERSHIP OR DOCTOR/ADMIN ROLE
CREATE POLICY "Consent access by owner or clinical staff"
  ON consent_records FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Clinical history access by owner or clinical staff"
  ON clinical_histories FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "History answers access by owner or clinical staff"
  ON history_answers FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Documents access by owner or clinical staff"
  ON documents FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Medications access by owner or clinical staff"
  ON medications FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Investigations access by owner or clinical staff"
  ON investigations FOR ALL
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Alerts read by owner or clinical staff, write by staff or backend"
  ON alerts FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Alerts managed by clinical staff"
  ON alerts FOR ALL
  USING (public.get_user_role() IN ('doctor', 'admin'))
  WITH CHECK (public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Consultations read by owner or staff"
  ON consultations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Consultations created by owner and managed by staff"
  ON consultations FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Consultations updated by clinical staff"
  ON consultations FOR UPDATE
  USING (public.get_user_role() IN ('doctor', 'admin'))
  WITH CHECK (public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Doctor notes read by owner or staff, written by doctors"
  ON doctor_notes FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
    OR public.get_user_role() IN ('doctor', 'admin')
  );

CREATE POLICY "Doctor notes created by doctors"
  ON doctor_notes FOR INSERT
  WITH CHECK (public.get_user_role() IN ('doctor', 'admin'));

CREATE POLICY "Audit logs read by admins and inserted by authenticated users"
  ON audit_logs FOR SELECT
  USING (public.get_user_role() = 'admin');

CREATE POLICY "Audit logs insert by authenticated users"
  ON audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- STORAGE POLICIES FOR MEDICAL DOCUMENTS
CREATE POLICY "Patients upload own medical documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'medical-documents'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.get_user_role() IN ('doctor', 'admin'))
  );

CREATE POLICY "Patients and clinical staff read medical documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'medical-documents'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.get_user_role() IN ('doctor', 'admin'))
  );
