export type UserRole = 'landing' | 'patient' | 'doctor' | 'admin';

export interface UserProfile {
  id: string;
  user_id?: string;
  full_name: string;
  role: 'patient' | 'doctor' | 'admin';
  phone?: string;
  language?: string;
  patient_code?: string;
  created_at?: string;
}

export interface AuthSession {
  user: {
    id: string;
    email?: string;
    role: 'patient' | 'doctor' | 'admin';
  } | null;
  profile: UserProfile | null;
}

export interface HistoryAnswer {
  id: string;
  patient_id: string;
  question: string;
  answer: string;
  input_method: 'voice' | 'touch' | 'text';
  language: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

export interface Consultation {
  id: string;
  patient_id: string;
  doctor_id?: string;
  department: string;
  token_number: string;
  status: 'waiting' | 'history_in_progress' | 'history_completed' | 'needs_review' | 'urgent' | 'consultation_completed';
  created_at: string;
  completed_at?: string;
}

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'ml' | 'kn' | 'bn' | 'mr';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  greeting: string;
  flagOrIcon: string;
}

export type Gender = 'Male' | 'Female' | 'Other';

export interface PatientDemographics {
  name: string;
  age: number;
  dob?: string;
  gender: Gender;
  phone: string;
  address: string;
  abhaDemoId: string;
  patientId: string;
  patientCode?: string;
  isExistingPatient: boolean;
  department: string;
}

export interface ConsentRecord {
  consentGiven: boolean;
  consentTimestamp: string;
  consentVersion: string;
  audioListened: boolean;
}

export interface ChiefComplaintData {
  primaryComplaint: string;
  duration: string;
  severity: number; // 1 to 10
  location?: string;
  painCharacter?: string; // Sharp, Dull, Burning, Crushing, Aching
  radiation?: string; // Left arm, jaw, back, none
  aggravatingFactors?: string;
  relievingFactors?: string;
  associatedSymptoms: string[];
  onset?: string;
  previousEpisodes?: boolean;
}

export type ChiefComplaint = ChiefComplaintData;

export interface PastMedicalCondition {
  condition: string;
  durationYears?: number;
  controlled?: boolean;
  notes?: string;
}

export type PastCondition = PastMedicalCondition;

export interface PastSurgery {
  procedure: string;
  year: number | string;
  hospital?: string;
}

export interface Medication {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration?: string;
  sourceDocument?: string;
}

export type MedicationItem = Medication;

export interface Allergy {
  allergen: string;
  allergyType?: 'Drug' | 'Food' | 'Environmental' | 'Other';
  reaction: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
}

export type AllergyItem = Allergy;

export interface FamilyHistoryItem {
  relation: string;
  condition: string;
}

export interface PersonalHistory {
  diet: 'Vegetarian' | 'Non-Vegetarian' | 'Eggetarian' | 'Vegan' | 'Other' | string;
  sleepHours: number;
  sleepQuality: 'Good' | 'Normal' | 'Disturbed' | 'Insomnia' | string;
  occupation: string;
  physicalActivity?: 'Sedentary' | 'Moderate' | 'Active' | string;
  habits?: string[];
  smoking?: boolean;
  alcohol?: boolean;
}

export interface ReviewOfSystems {
  constitutional?: string;
  cardiovascular: string | string[];
  respiratory: string | string[];
  gastrointestinal: string | string[];
  neurological: string | string[];
  musculoskeletal: string | string[];
  integumentary: string | string[];
  endocrine?: string | string[];
  general?: string[];
}

export type PrakritiType = 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Kapha-Vata' | 'Tridoshic' | 'Tridoshaja';
export type AgniType = 'Samagni' | 'Vishamagni' | 'Tikshnagni' | 'Mandagni';
export type KoshthaType = 'Mridu' | 'Madhyama' | 'Krura';
export type ParikshaLevel = 'Pravara (High)' | 'Madhyama (Medium)' | 'Avara (Low)' | string;

export interface AyushHistory {
  isAyushMode: boolean;
  prakriti: PrakritiType;
  vikriti?: string;
  agni: AgniType;
  koshtha: KoshthaType;
  sara?: string;
  samhanana?: string;
  pramana?: string;
  satmya?: string;
  sattva?: ParikshaLevel;
  aharaShakti?: string;
  vyayamaShakti?: string;
  vaya?: string;
  aharaHabits?: string[] | string;
  viharaHabits?: string[] | string;
  nidanaFactors?: string;
  sampraptiSummary?: string;
  sampraptiNotes?: string;
}

export interface LabInvestigation {
  id?: string;
  testName: string;
  result: string;
  referenceRange: string;
  status: 'Normal' | 'Needs Review' | 'Critical';
  documentDate?: string;
}

export type InvestigationItem = LabInvestigation;

export type DocumentType = 'Prescription' | 'Laboratory Report' | 'Lab Report' | 'Discharge Summary' | 'Imaging Report' | 'Previous Consultation';

export interface MedicalDocument {
  id: string;
  patientId: string;
  documentType: DocumentType;
  fileName: string;
  documentDate: string;
  hospitalOrClinic: string;
  doctorName?: string;
  ocrText?: string;
  extractedText?: string;
  extractedDiagnoses: string[];
  extractedMedications: Medication[];
  extractedInvestigations: LabInvestigation[];
  extractedProcedures: string[];
  isVerified?: boolean;
  confidenceScore: number;
  uploadedAt: string;
  processingState?: string;
  verificationStatus?: string;
}

export interface MedicalTimelineEvent {
  id: string;
  year?: number;
  dateStr?: string;
  date?: string;
  eventType?: 'Consultation' | 'Investigation' | 'Admission' | 'Surgery' | 'Prescription';
  category?: 'Consultation' | 'Investigation' | 'Admission' | 'Surgery' | 'Medication';
  title: string;
  facility?: string;
  doctorName?: string;
  summary: string;
  documentId?: string;
}

export type TimelineEvent = MedicalTimelineEvent;

export interface RedFlagAlert {
  id: string;
  patientId?: string;
  alertType?: string;
  description: string;
  priority: 'Urgent' | 'High' | 'Moderate';
  status: 'Active' | 'Acknowledged' | 'Resolved';
  triggeredRule?: string;
  symptomsTriggered?: string[];
  createdAt?: string;
  detectedAt?: string;
  acknowledgedAt?: string;
}

export interface DoctorNote {
  id: string;
  patientId: string;
  doctorId?: string;
  doctorName: string;
  note: string;
  prescriptionsPrescribed?: string;
  advice?: string;
  createdAt: string;
}

export type PatientQueueStatus =
  | 'Waiting'
  | 'History Completed'
  | 'Needs Review'
  | 'Urgent'
  | 'Consultation Completed';

export type PatientStatus = PatientQueueStatus;
export type Department = string;

export type IntakeStep =
  | 'identify'
  | 'consent'
  | 'language'
  | 'history'
  | 'ayush'
  | 'documents'
  | 'timeline'
  | 'review'
  | 'complete';

export interface PatientRecord {
  id: string;
  patientCode?: string;
  tokenNumber: string;
  department: Department;
  preferredLanguage: LanguageCode;
  demographics: PatientDemographics;
  consent?: ConsentRecord;
  consentGiven?: boolean;
  consentTimestamp?: string;
  chiefComplaint: ChiefComplaintData;
  pastMedicalHistory: PastMedicalCondition[];
  pastSurgicalHistory: PastSurgery[];
  currentMedications: Medication[];
  allergies: Allergy[];
  familyHistory: FamilyHistoryItem[];
  personalHistory: PersonalHistory;
  reviewOfSystems: ReviewOfSystems;
  ayushHistory?: AyushHistory;
  documents: MedicalDocument[];
  investigations?: LabInvestigation[];
  timeline: MedicalTimelineEvent[];
  alerts: RedFlagAlert[];
  doctorNotes?: DoctorNote[];
  status: PatientQueueStatus;
  intakeProgressPercent?: number;
  aiGeneratedSummary?: string;
  physicianConfirmedHistory?: boolean;
  assignedDoctorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalPatients: number;
  todayPatients: number;
  completedIntakes: number;
  pendingConsultations: number;
  urgentAlerts: number;
  activeDoctors: number;
  averageIntakeMinutes?: number;
  departmentBreakdown: { department: string; patientCount?: number; count?: number }[];
  hourlyRegistrations: { hour: string; count: number }[];
  languageDistribution: { language: string; count: number; percentage?: number }[];
}

export interface FHIRResourceBundle {
  resourceType: 'Bundle';
  type: 'transaction';
  id: string;
  timestamp: string;
  entry: Array<{
    fullUrl: string;
    resource: {
      resourceType: string;
      id: string;
      [key: string]: any;
    };
  }>;
}
