import { PatientRecord, AdminStats, MedicalDocument } from '../types';

export const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'pat-101',
    tokenNumber: 'A-101',
    department: 'Cardiology',
    preferredLanguage: 'en',
    status: 'Urgent',
    intakeProgressPercent: 100,
    physicianConfirmedHistory: false,
    createdAt: '2026-09-07T08:15:00Z',
    updatedAt: '2026-09-07T08:30:00Z',
    demographics: {
      name: 'Ravi Kumar',
      age: 48,
      dob: '1978-04-12',
      gender: 'Male',
      phone: '+91 98450 12345',
      address: 'Plot 42, Green Glen Layout, Bengaluru, Karnataka',
      abhaDemoId: '91-4521-8890-1234',
      patientId: 'MED-2026-0891',
      isExistingPatient: true,
      department: 'Cardiology'
    },
    consent: {
      consentGiven: true,
      consentTimestamp: '2026-09-07T08:16:30Z',
      consentVersion: 'v2.1-IN-DEMO',
      audioListened: true
    },
    chiefComplaint: {
      primaryComplaint: 'Chest Pain',
      duration: '2 hours',
      severity: 8,
      location: 'Substernal / central chest',
      painCharacter: 'Heavy, tight, crushing pressure',
      radiation: 'Radiating to left arm and jaw',
      aggravatingFactors: 'Deep breathing and slight exertion',
      relievingFactors: 'Resting upright slightly helps',
      associatedSymptoms: ['Profuse sweating (diaphoresis)', 'Shortness of breath', 'Nausea']
    },
    pastMedicalHistory: [
      { condition: 'Hypertension', durationYears: 6, controlled: false, notes: 'Irregular medication adherence' },
      { condition: 'Dyslipidemia', durationYears: 3, controlled: true }
    ],
    pastSurgicalHistory: [],
    currentMedications: [
      { medicineName: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily (morning)', duration: '2 years' },
      { medicineName: 'Atorvastatin', dosage: '20 mg', frequency: 'At bedtime', duration: '1 year' }
    ],
    allergies: [
      { allergen: 'Penicillin', allergyType: 'Drug', reaction: 'Urticaria & facial swelling', severity: 'Severe' }
    ],
    familyHistory: [
      { relation: 'Father', condition: 'Myocardial Infarction at age 52' },
      { relation: 'Mother', condition: 'Type 2 Diabetes' }
    ],
    personalHistory: {
      diet: 'Non-Vegetarian',
      sleepHours: 6,
      sleepQuality: 'Disturbed',
      occupation: 'Transport Manager (high stress)',
      physicalActivity: 'Sedentary',
      habits: ['Cigarette smoking (10 pack-years)', 'Occasional alcohol']
    },
    reviewOfSystems: {
      general: ['Fatigue', 'Cold sweat'],
      cardiovascular: ['Chest heaviness', 'Palpitations'],
      respiratory: ['Dyspnea on mild exertion'],
      gastrointestinal: ['Mild nausea without vomiting'],
      neurological: ['Lightheadedness'],
      musculoskeletal: ['Left arm ache'],
      integumentary: ['Pale, clammy skin'],
      endocrine: []
    },
    ayushHistory: {
      isAyushMode: false,
      prakriti: 'Pitta-Kapha',
      agni: 'Samagni',
      koshtha: 'Madhyama'
    },
    documents: [
      {
        id: 'doc-101-1',
        patientId: 'pat-101',
        documentType: 'Prescription',
        fileName: 'Apollo_Cardio_Prescription_2025.pdf',
        documentDate: '2025-11-14',
        hospitalOrClinic: 'Apollo Hospital Bengaluru - Cardiology OPD',
        doctorName: 'Dr. Suresh V. Rao (DM Cardio)',
        ocrText: 'R/x: Tab Amlodipine 5mg 1-0-0. Tab Atorvastatin 20mg 0-0-1. Advice: Lipid profile, ECG 6 monthly, low salt diet.',
        extractedDiagnoses: ['Essential Hypertension Stage 2', 'Hyperlipidemia'],
        extractedMedications: [
          { medicineName: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: 'Ongoing' },
          { medicineName: 'Atorvastatin', dosage: '20mg', frequency: 'Bedtime', duration: 'Ongoing' }
        ],
        extractedInvestigations: [],
        extractedProcedures: ['Resting 12-lead ECG'],
        isVerified: true,
        confidenceScore: 98,
        uploadedAt: '2026-09-07T08:20:00Z'
      },
      {
        id: 'doc-101-2',
        patientId: 'pat-101',
        documentType: 'Laboratory Report',
        fileName: 'Lipid_Panel_Report_2026.pdf',
        documentDate: '2026-02-18',
        hospitalOrClinic: 'SRL Diagnostics Malleshwaram',
        ocrText: 'Total Cholesterol: 242 mg/dL. Triglycerides: 210 mg/dL. HDL: 38 mg/dL. LDL Cholesterol: 162 mg/dL.',
        extractedDiagnoses: ['Dyslipidemia'],
        extractedMedications: [],
        extractedInvestigations: [
          { id: 'inv-1', testName: 'Total Cholesterol', result: '242 mg/dL', referenceRange: '< 200 mg/dL', status: 'Needs Review', documentDate: '2026-02-18' },
          { id: 'inv-2', testName: 'LDL Cholesterol', result: '162 mg/dL', referenceRange: '< 100 mg/dL', status: 'Needs Review', documentDate: '2026-02-18' },
          { id: 'inv-3', testName: 'HDL Cholesterol', result: '38 mg/dL', referenceRange: '> 40 mg/dL', status: 'Needs Review', documentDate: '2026-02-18' }
        ],
        extractedProcedures: [],
        isVerified: true,
        confidenceScore: 96,
        uploadedAt: '2026-09-07T08:21:00Z'
      }
    ],
    timeline: [
      {
        id: 'tl-101-1',
        year: 2020,
        dateStr: '2020-08-10',
        eventType: 'Consultation',
        title: 'Initial Hypertension Diagnosis',
        facility: 'Manipal Hospital, Bengaluru',
        summary: 'Detected blood pressure 160/100 mmHg. Started on antihypertensives.'
      },
      {
        id: 'tl-101-2',
        year: 2025,
        dateStr: '2025-11-14',
        eventType: 'Prescription',
        title: 'Cardiology Review & Statin Prescription',
        facility: 'Apollo Hospital Bengaluru',
        summary: 'Added Atorvastatin 20mg for rising LDL levels. Regular follow-up advised.'
      },
      {
        id: 'tl-101-3',
        year: 2026,
        dateStr: '2026-02-18',
        eventType: 'Investigation',
        title: 'Lipid Profile Investigation',
        facility: 'SRL Diagnostics',
        summary: 'Total Cholesterol elevated at 242 mg/dL; LDL elevated at 162 mg/dL.'
      },
      {
        id: 'tl-101-4',
        year: 2026,
        dateStr: '2026-09-07',
        eventType: 'Consultation',
        title: 'Emergency Cardiology Walk-in Intake',
        facility: 'ClinIQ OPD Kiosk #1',
        summary: 'Acute chest pain with left arm radiation and diaphoresis. Flagged for immediate ECG and physician triage.'
      }
    ],
    alerts: [
      {
        id: 'alt-101-1',
        patientId: 'pat-101',
        alertType: 'Cardiac Red-Flag',
        description: 'Possible acute coronary syndrome: Acute retrosternal crushing chest pain with radiation to left arm and cold diaphoresis.',
        priority: 'Urgent',
        status: 'Active',
        symptomsTriggered: ['Chest pain', 'Left arm radiation', 'Diaphoresis', 'Dyspnea'],
        createdAt: '2026-09-07T08:24:00Z'
      }
    ],
    doctorNotes: [],
    aiGeneratedSummary: `PATIENT CLINICAL INTAKE SUMMARY (PRE-CONSULTATION DRAFT)
Patient: Ravi Kumar | Age/Sex: 48Y / Male | ID: MED-2026-0891 | Token: A-101
ABHA Demo ID: 91-4521-8890-1234 | Department: Cardiology

CHIEF COMPLAINT:
Severe substernal chest discomfort (rated 8/10 on pain scale) for 2 hours.

HISTORY OF PRESENT ILLNESS:
Patient reports sudden-onset heavy crushing pressure localized to central retrosternal area starting ~2 hours ago at rest. Pain radiates to the left arm and jaw. Associated with profuse sweating (diaphoresis), dyspnea on mild exertion, and mild nausea. Partially relieved by sitting forward.

PAST MEDICAL & SURGICAL HISTORY:
- Essential Hypertension x 6 years (irregular compliance).
- Dyslipidemia x 3 years.
- No prior surgeries reported.

DRUG & ALLERGY HISTORY:
- Current: Tab Amlodipine 5mg OD, Tab Atorvastatin 20mg HS.
- ALLERGY: Severe Penicillin allergy (anaphylaxis/urticaria warning).

FAMILY & PERSONAL HISTORY:
- Family History: Father suffered MI at age 52; Mother has T2D.
- Lifestyle: Smoker (10 pack-years), high-stress desk job, sedentary.

DIGITIZED DOCUMENTS & INVESTIGATIONS:
- Lipid Profile (Feb 2026): Total Cholesterol 242 mg/dL, LDL 162 mg/dL (both elevated).
- Prior Prescription: Confirmed Amlodipine & Atorvastatin.

TRIAGE RED-FLAG WARNING:
High clinical urgency. Immediate 12-lead ECG, troponin I/T assay, and senior cardiologist bedside review recommended.
*AI-generated extraction — physician verification required.*`
  },
  {
    id: 'pat-102',
    tokenNumber: 'AY-204',
    department: 'AYUSH / Ayurveda',
    preferredLanguage: 'hi',
    status: 'History Completed',
    intakeProgressPercent: 100,
    physicianConfirmedHistory: false,
    createdAt: '2026-09-07T08:45:00Z',
    updatedAt: '2026-09-07T09:05:00Z',
    demographics: {
      name: 'Priya Sharma',
      age: 34,
      dob: '1992-06-25',
      gender: 'Female',
      phone: '+91 94120 78901',
      address: 'Sector 14, Gurugram, Haryana',
      abhaDemoId: '91-3312-9901-5678',
      patientId: 'MED-2026-0914',
      isExistingPatient: false,
      department: 'AYUSH / Ayurveda'
    },
    consent: {
      consentGiven: true,
      consentTimestamp: '2026-09-07T08:46:15Z',
      consentVersion: 'v2.1-IN-DEMO',
      audioListened: false
    },
    chiefComplaint: {
      primaryComplaint: 'Abdominal pain & Chronic Bloating (Agni Mandya)',
      duration: '4 months',
      severity: 5,
      location: 'Epigastric and periumbilical discomfort',
      painCharacter: 'Dull ache, abdominal heaviness post meals',
      radiation: 'None',
      aggravatingFactors: 'Late night meals, heavy dairy/wheat, anxiety',
      relievingFactors: 'Warm water, fasting/light liquid diet',
      associatedSymptoms: ['Constipation (Krura Koshtha)', 'Acid reflux', 'Lethargy after food (Alasya)']
    },
    pastMedicalHistory: [
      { condition: 'Mild Hypothyroidism', durationYears: 2, controlled: true, notes: 'Subclinical, borderline TSH' }
    ],
    pastSurgicalHistory: [
      { procedure: 'Appendectomy (Laparoscopic)', year: 2019, hospital: 'Fortis Hospital Mohali' }
    ],
    currentMedications: [
      { medicineName: 'Levothyroxine', dosage: '25 mcg', frequency: 'Empty stomach (morning)', duration: '2 years' }
    ],
    allergies: [
      { allergen: 'Dust mites', allergyType: 'Environmental', reaction: 'Sneezing and rhinitis', severity: 'Mild' }
    ],
    familyHistory: [
      { relation: 'Mother', condition: 'Hypothyroidism, Osteoarthritis' }
    ],
    personalHistory: {
      diet: 'Vegetarian',
      sleepHours: 6.5,
      sleepQuality: 'Disturbed',
      occupation: 'Software Quality Engineer',
      physicalActivity: 'Moderate',
      habits: ['None']
    },
    reviewOfSystems: {
      general: ['Fatigue post lunchtime'],
      cardiovascular: [],
      respiratory: [],
      gastrointestinal: ['Irregular bowel evacuation', 'Belching', 'Bloating'],
      neurological: ['Mild tension headaches when stressed'],
      musculoskeletal: [],
      integumentary: ['Dry skin during winter'],
      endocrine: ['Known borderline thyroid']
    },
    ayushHistory: {
      isAyushMode: true,
      prakriti: 'Vata-Pitta',
      vikriti: 'Vata-Kapha dushti with Agnimandya and Sama condition',
      agni: 'Vishamagni',
      koshtha: 'Krura',
      sara: 'Madhyama Rasa & Meda Sara',
      samhanana: 'Madhyama',
      pramana: 'Sama Pramana',
      satmya: 'Katu-Tikta satmya',
      sattva: 'Madhyama (Medium)',
      aharaShakti: 'Moderate',
      vyayamaShakti: 'Moderate',
      vaya: 'Madhyama',
      aharaHabits: ['Irregular meal timings due to shift work', 'Intake of cold refrigerated food', 'Late dinner post 9:30 PM'],
      viharaHabits: ['Night screen exposure before sleep', 'Suppression of natural urges (Vegadharana - Adhovata/Purisha)'],
      nidanaFactors: 'Asatmya ahara sevana, Vishamashana, Ratrijagarana (erratic sleep)',
      sampraptiSummary: 'Manda Agni leading to Ama formation in Annavaha Srotas, causing Vibandha and Adhmana.'
    },
    documents: [
      {
        id: 'doc-102-1',
        patientId: 'pat-102',
        documentType: 'Laboratory Report',
        fileName: 'Thyroid_Profile_July_2026.pdf',
        documentDate: '2026-07-12',
        hospitalOrClinic: 'Dr Lal PathLabs',
        ocrText: 'TSH: 5.8 mIU/L (High). Free T4: 1.1 ng/dL (Normal). Free T3: 2.9 pg/mL (Normal).',
        extractedDiagnoses: ['Borderline Elevated TSH / Subclinical Hypothyroidism'],
        extractedMedications: [],
        extractedInvestigations: [
          { id: 'inv-4', testName: 'TSH (Thyroid Stimulating Hormone)', result: '5.8 mIU/L', referenceRange: '0.4 - 4.2 mIU/L', status: 'Needs Review', documentDate: '2026-07-12' },
          { id: 'inv-5', testName: 'Free T4', result: '1.1 ng/dL', referenceRange: '0.8 - 1.8 ng/dL', status: 'Normal', documentDate: '2026-07-12' }
        ],
        extractedProcedures: [],
        isVerified: true,
        confidenceScore: 97,
        uploadedAt: '2026-09-07T08:52:00Z'
      }
    ],
    timeline: [
      {
        id: 'tl-102-1',
        year: 2019,
        dateStr: '2019-03-22',
        eventType: 'Surgery',
        title: 'Laparoscopic Appendectomy',
        facility: 'Fortis Hospital Mohali',
        summary: 'Uncomplicated acute appendicitis treated with laparoscopic appendectomy.'
      },
      {
        id: 'tl-102-2',
        year: 2024,
        dateStr: '2024-05-10',
        eventType: 'Consultation',
        title: 'Initial Thyroid Evaluation',
        facility: 'Max Healthcare Gurugram',
        summary: 'Initiated on Levothyroxine 25 mcg for subclinical hypothyroidism.'
      },
      {
        id: 'tl-102-3',
        year: 2026,
        dateStr: '2026-07-12',
        eventType: 'Investigation',
        title: 'Thyroid Function Test Followup',
        facility: 'Dr Lal PathLabs',
        summary: 'TSH slightly elevated at 5.8 mIU/L.'
      },
      {
        id: 'tl-102-4',
        year: 2026,
        dateStr: '2026-09-07',
        eventType: 'Consultation',
        title: 'Ayurvedic OPD Holistic Intake',
        facility: 'ClinIQ AYUSH Counter',
        summary: 'Detailed Dasha-vidha Pariksha completed. Presenting with Agnimandya and Krura Koshtha.'
      }
    ],
    alerts: [],
    doctorNotes: [],
    aiGeneratedSummary: `PATIENT CLINICAL INTAKE SUMMARY (PRE-CONSULTATION DRAFT)
Patient: Priya Sharma | Age/Sex: 34Y / Female | ID: MED-2026-0914 | Token: AY-204
ABHA Demo ID: 91-3312-9901-5678 | Department: AYUSH / Ayurveda OPD

CHIEF COMPLAINT:
Chronic postprandial abdominal fullness, epigastric heaviness, and constipation for 4 months.

HISTORY OF PRESENT ILLNESS:
Patient experiences irregular digestion with marked bloating within 30 minutes of eating solid meals. Reports hard, dry stools passed every 2-3 days (Krura Koshtha). Symptoms exacerbated by late dinners, cold meals, and prolonged work hours.

AYUSH / AYURVEDA ASSESSMENT:
- Prakriti: Vata-Pitta
- Agni: Vishamagni (fluctuating digestive fire)
- Koshtha: Krura (hard bowel habit, tendency for dry constipation)
- Sattva: Madhyama | Ahara Shakti: Moderate | Vyayama Shakti: Moderate
- Nidana: Vishamashana (irregular eating), Ratrijagarana (altered sleep cycle), Vegadharana
- Samprapti: Vata vitiation in Pakwashaya & Samana Vayu disturbance leading to sluggish Jatharagni and Ama formation.

PAST MEDICAL & SURGICAL:
- Subclinical Hypothyroidism on Tab Levothyroxine 25mcg OD.
- History of Laparoscopic Appendectomy (2019).

PREVIOUS INVESTIGATIONS:
- TSH 5.8 mIU/L (Needs Review — slightly above reference 0.4-4.2 mIU/L).

RECOMMENDATION:
Evaluate for Deepana-Pachana therapy, Vatanulomana regimen, and dietary chronobiology realignment.
*AI-generated extraction — physician verification required.*`
  },
  {
    id: 'pat-103',
    tokenNumber: 'P-308',
    department: 'Pulmonology',
    preferredLanguage: 'ta',
    status: 'Waiting',
    intakeProgressPercent: 90,
    physicianConfirmedHistory: false,
    createdAt: '2026-09-07T09:10:00Z',
    updatedAt: '2026-09-07T09:25:00Z',
    demographics: {
      name: 'Arjun Raj',
      age: 29,
      dob: '1997-01-18',
      gender: 'Male',
      phone: '+91 97890 54321',
      address: 'Anna Nagar West, Chennai, Tamil Nadu',
      abhaDemoId: '91-8843-1209-7744',
      patientId: 'MED-2026-0945',
      isExistingPatient: false,
      department: 'Pulmonology'
    },
    consent: {
      consentGiven: true,
      consentTimestamp: '2026-09-07T09:11:00Z',
      consentVersion: 'v2.1-IN-DEMO',
      audioListened: false
    },
    chiefComplaint: {
      primaryComplaint: 'Persistent Cough & Evening Fever',
      duration: '12 days',
      severity: 6,
      location: 'Chest and throat irritation',
      painCharacter: 'Hacking cough with yellowish mucoid sputum',
      radiation: 'None',
      aggravatingFactors: 'Cold drinks, evening air, lying supine',
      relievingFactors: 'Steam inhalation, warm fluids',
      associatedSymptoms: ['Low-grade evening fever (100°F)', 'Night sweats', 'Mild loss of appetite']
    },
    pastMedicalHistory: [
      { condition: 'Mild Childhood Asthma', durationYears: 8, controlled: true, notes: 'Resolved in adolescence' }
    ],
    pastSurgicalHistory: [],
    currentMedications: [
      { medicineName: 'Paracetamol', dosage: '650 mg', frequency: 'As needed for fever', duration: '5 days' },
      { medicineName: 'Ambroxol Cough Syrup', dosage: '10 ml', frequency: 'Thrice daily', duration: '4 days' }
    ],
    allergies: [],
    familyHistory: [],
    personalHistory: {
      diet: 'Non-Vegetarian',
      sleepHours: 7,
      sleepQuality: 'Good',
      occupation: 'Civil Site Engineer (exposure to construction dust)',
      physicalActivity: 'Active',
      habits: ['Non-smoker', 'No alcohol']
    },
    reviewOfSystems: {
      general: ['Low-grade fever', 'Mild chills in evening'],
      cardiovascular: [],
      respiratory: ['Productive cough with yellow sputum', 'Mild chest soreness from coughing'],
      gastrointestinal: ['Mildly decreased appetite'],
      neurological: [],
      musculoskeletal: [],
      integumentary: [],
      endocrine: []
    },
    ayushHistory: {
      isAyushMode: false,
      prakriti: 'Kapha',
      agni: 'Mandagni',
      koshtha: 'Madhyama'
    },
    documents: [
      {
        id: 'doc-103-1',
        patientId: 'pat-103',
        documentType: 'Laboratory Report',
        fileName: 'Complete_Blood_Count_Sept_2026.pdf',
        documentDate: '2026-09-05',
        hospitalOrClinic: 'Aarthi Scans & Labs Chennai',
        ocrText: 'Hemoglobin: 13.8 g/dL. Total Leukocyte Count (WBC): 12,400 cells/cumm (Elevated). Neutrophils: 78%. ESR: 32 mm/hr (Elevated). Platelet Count: 280,000 /cumm.',
        extractedDiagnoses: ['Leukocytosis with Neutrophilia', 'Elevated Inflammatory Marker (ESR)'],
        extractedMedications: [],
        extractedInvestigations: [
          { id: 'inv-6', testName: 'Total Leukocyte Count (WBC)', result: '12,400 cells/cumm', referenceRange: '4,000 - 11,000 cells/cumm', status: 'Needs Review', documentDate: '2026-09-05' },
          { id: 'inv-7', testName: 'ESR (1st Hour)', result: '32 mm/hr', referenceRange: '< 15 mm/hr', status: 'Needs Review', documentDate: '2026-09-05' },
          { id: 'inv-8', testName: 'Hemoglobin', result: '13.8 g/dL', referenceRange: '13.0 - 17.0 g/dL', status: 'Normal', documentDate: '2026-09-05' }
        ],
        extractedProcedures: ['CBC with Differential'],
        isVerified: true,
        confidenceScore: 95,
        uploadedAt: '2026-09-07T09:18:00Z'
      }
    ],
    timeline: [
      {
        id: 'tl-103-1',
        year: 2026,
        dateStr: '2026-09-05',
        eventType: 'Investigation',
        title: 'Complete Hemogram and Inflammatory Markers',
        facility: 'Aarthi Scans & Labs',
        summary: 'Elevated WBC count (12,400) and ESR (32 mm/hr) suggestive of active infection/inflammation.'
      },
      {
        id: 'tl-103-2',
        year: 2026,
        dateStr: '2026-09-07',
        eventType: 'Consultation',
        title: 'Pulmonology Kiosk Intake',
        facility: 'ClinIQ Kiosk #3',
        summary: 'Submitting 12-day history of productive cough, occupational dust exposure, and fever.'
      }
    ],
    alerts: [
      {
        id: 'alt-103-1',
        patientId: 'pat-103',
        alertType: 'Respiratory Infection Warning',
        description: 'Productive cough lasting > 10 days with evening pyrexia and elevated WBC in a patient with occupational dust exposure.',
        priority: 'Moderate',
        status: 'Active',
        symptomsTriggered: ['Persistent cough > 10 days', 'Fever', 'Leukocytosis'],
        createdAt: '2026-09-07T09:20:00Z'
      }
    ],
    doctorNotes: [],
    aiGeneratedSummary: `PATIENT CLINICAL INTAKE SUMMARY (PRE-CONSULTATION DRAFT)
Patient: Arjun Raj | Age/Sex: 29Y / Male | ID: MED-2026-0945 | Token: P-308
ABHA Demo ID: 91-8843-1209-7744 | Department: Pulmonology

CHIEF COMPLAINT:
Productive cough with yellow sputum and low-grade evening fever for 12 days.

HISTORY OF PRESENT ILLNESS:
Patient developed dry throat and cough approximately 12 days ago, which became progressively productive with yellowish mucoid expectoration. Associated with low-grade fever peaking in late afternoons (up to 100°F) and mild diaphoresis at night. Patient works as a civil site engineer with frequent construction dust exposure.

PAST MEDICAL & SURGICAL:
- Childhood asthma (in remission for over 10 years).
- No known chronic systemic illnesses or surgical interventions.

MEDICATIONS & ALLERGIES:
- Paracetamol 650mg SOS, Ambroxol syrup.
- No known drug or food allergies.

DIGITIZED INVESTIGATIONS:
- CBC (Sep 5, 2026): Leukocytosis (WBC 12,400 /cumm, Neutrophils 78%) and elevated ESR (32 mm/hr).

RECOMMENDATION:
Consider chest radiograph (CXR PA), sputum culture/smear, and pulmonary auscultation.
*AI-generated extraction — physician verification required.*`
  },
  {
    id: 'pat-104',
    tokenNumber: 'G-115',
    department: 'General Medicine',
    preferredLanguage: 'hi',
    status: 'Needs Review',
    intakeProgressPercent: 100,
    physicianConfirmedHistory: true,
    createdAt: '2026-09-07T07:30:00Z',
    updatedAt: '2026-09-07T08:10:00Z',
    demographics: {
      name: 'Meena Devi',
      age: 62,
      dob: '1964-11-03',
      gender: 'Female',
      phone: '+91 98231 65432',
      address: 'Civil Lines, Prayagraj, Uttar Pradesh',
      abhaDemoId: '91-1190-7765-3321',
      patientId: 'MED-2026-0782',
      isExistingPatient: true,
      department: 'General Medicine'
    },
    consent: {
      consentGiven: true,
      consentTimestamp: '2026-09-07T07:32:00Z',
      consentVersion: 'v2.1-IN-DEMO',
      audioListened: true
    },
    chiefComplaint: {
      primaryComplaint: 'Bilateral Tingling in Feet & High Blood Sugar',
      duration: '3 months',
      severity: 5,
      location: 'Both soles and toes (stocking pattern)',
      painCharacter: 'Pins and needles sensation, burning at night',
      radiation: 'Ascending to mid-calves',
      aggravatingFactors: 'Prolonged standing, night time bed rest',
      relievingFactors: 'Gentle foot massage, wearing loose cotton socks',
      associatedSymptoms: ['Increased thirst (polydipsia)', 'Nocturia (waking 3 times at night)', 'Blurry vision']
    },
    pastMedicalHistory: [
      { condition: 'Type 2 Diabetes Mellitus', durationYears: 12, controlled: false, notes: 'Poor glycemic control' },
      { condition: 'Hypertension', durationYears: 8, controlled: true }
    ],
    pastSurgicalHistory: [
      { procedure: 'Bilateral Cataract Surgery (IOL)', year: 2022, hospital: 'Shroff Eye Centre' }
    ],
    currentMedications: [
      { medicineName: 'Metformin', dosage: '1000 mg', frequency: 'Twice daily after meals', duration: '6 years' },
      { medicineName: 'Glimepiride', dosage: '2 mg', frequency: 'Once daily before breakfast', duration: '3 years' },
      { medicineName: 'Telmisartan', dosage: '40 mg', frequency: 'Once daily morning', duration: '5 years' }
    ],
    allergies: [
      { allergen: 'Sulfa drugs (Cotrimoxazole)', allergyType: 'Drug', reaction: 'Maculopapular rash', severity: 'Moderate' }
    ],
    familyHistory: [
      { relation: 'Mother', condition: 'Type 2 Diabetes with diabetic nephropathy' },
      { relation: 'Brother', condition: 'Hypertension' }
    ],
    personalHistory: {
      diet: 'Vegetarian',
      sleepHours: 5.5,
      sleepQuality: 'Disturbed',
      occupation: 'Homemaker / Retired Teacher',
      physicalActivity: 'Sedentary',
      habits: ['None']
    },
    reviewOfSystems: {
      general: ['Fatigue', 'Weight loss of ~3 kg over 4 months'],
      cardiovascular: ['Normal blood pressure on medication'],
      respiratory: [],
      gastrointestinal: [],
      neurological: ['Bilateral peripheral paresthesias in lower extremities', 'Decreased vibratory sense in toes'],
      musculoskeletal: ['Mild bilateral knee stiffness (early osteoarthritis)'],
      integumentary: ['Dry heels, no active ulcerations'],
      endocrine: ['Polydipsia, polyuria']
    },
    ayushHistory: {
      isAyushMode: false,
      prakriti: 'Kapha-Vata',
      agni: 'Mandagni',
      koshtha: 'Madhyama'
    },
    documents: [
      {
        id: 'doc-104-1',
        patientId: 'pat-104',
        documentType: 'Laboratory Report',
        fileName: 'Diabetic_Panel_HbA1c_Aug_2026.pdf',
        documentDate: '2026-08-28',
        hospitalOrClinic: 'Max Lab Diagnostics',
        ocrText: 'HbA1c Glycated Hemoglobin: 8.6 % (Elevated). Fasting Blood Glucose: 168 mg/dL. Postprandial Glucose: 245 mg/dL. Serum Creatinine: 1.05 mg/dL. eGFR: 68 mL/min/1.73m2. Urine Microalbumin: 45 mg/L (Microalbuminuria).',
        extractedDiagnoses: ['Uncontrolled Type 2 Diabetes Mellitus', 'Early Diabetic Nephropathy / Microalbuminuria', 'Diabetic Peripheral Neuropathy'],
        extractedMedications: [],
        extractedInvestigations: [
          { id: 'inv-9', testName: 'HbA1c (Glycated Hemoglobin)', result: '8.6 %', referenceRange: '< 5.7 % (Good Control: < 7.0%)', status: 'Needs Review', documentDate: '2026-08-28' },
          { id: 'inv-10', testName: 'Fasting Plasma Glucose', result: '168 mg/dL', referenceRange: '70 - 100 mg/dL', status: 'Needs Review', documentDate: '2026-08-28' },
          { id: 'inv-11', testName: 'Postprandial Blood Glucose', result: '245 mg/dL', referenceRange: '< 140 mg/dL', status: 'Needs Review', documentDate: '2026-08-28' },
          { id: 'inv-12', testName: 'Urine Microalbumin', result: '45 mg/L', referenceRange: '< 20 mg/L', status: 'Needs Review', documentDate: '2026-08-28' },
          { id: 'inv-13', testName: 'Serum Creatinine', result: '1.05 mg/dL', referenceRange: '0.6 - 1.2 mg/dL', status: 'Normal', documentDate: '2026-08-28' }
        ],
        extractedProcedures: ['Glycemic Profile & Renal Chemistry'],
        isVerified: true,
        confidenceScore: 99,
        uploadedAt: '2026-09-07T07:40:00Z'
      }
    ],
    timeline: [
      {
        id: 'tl-104-1',
        year: 2014,
        dateStr: '2014-04-15',
        eventType: 'Consultation',
        title: 'Type 2 Diabetes Mellitus Diagnosis',
        facility: 'Prayagraj District Hospital',
        summary: 'Diagnosed with fasting glucose 190 mg/dL. Started on Metformin 500mg BD.'
      },
      {
        id: 'tl-104-2',
        year: 2022,
        dateStr: '2022-09-12',
        eventType: 'Surgery',
        title: 'Bilateral Cataract Phacoemulsification',
        facility: 'Shroff Eye Centre',
        summary: 'Successful IOL implantation; post-op retina documented mild non-proliferative diabetic retinopathy.'
      },
      {
        id: 'tl-104-3',
        year: 2026,
        dateStr: '2026-08-28',
        eventType: 'Investigation',
        title: 'Comprehensive Diabetic & Renal Panel',
        facility: 'Max Lab Diagnostics',
        summary: 'HbA1c elevated at 8.6%; positive microalbuminuria (45 mg/L).'
      },
      {
        id: 'tl-104-4',
        year: 2026,
        dateStr: '2026-09-07',
        eventType: 'Consultation',
        title: 'Endocrinology / General Medicine Kiosk Intake',
        facility: 'ClinIQ Intake Counter #2',
        summary: 'Completed full intake for uncontrolled T2D and stocking-glove paresthesias.'
      }
    ],
    alerts: [
      {
        id: 'alt-104-1',
        patientId: 'pat-104',
        alertType: 'Uncontrolled Glycemia & Neuropathy',
        description: 'HbA1c 8.6% with symptoms of peripheral diabetic neuropathy and positive microalbuminuria.',
        priority: 'High',
        status: 'Acknowledged',
        symptomsTriggered: ['Stocking-glove paresthesias', 'HbA1c 8.6%', 'Microalbuminuria'],
        createdAt: '2026-09-07T07:45:00Z'
      }
    ],
    doctorNotes: [
      {
        id: 'dn-104-1',
        patientId: 'pat-104',
        doctorId: 'DOC-12',
        doctorName: 'Dr. Anita Deshmukh (MD Med)',
        note: 'Reviewed intake history and verified lab values. Patient has marked diabetic neuropathy symptoms. Added Pregabalin 75mg at night and planned to upgrade oral hypoglycemics to include SGLT2 inhibitor (Empagliflozin 10mg) for renal protection given microalbuminuria.',
        prescriptionsPrescribed: 'Tab Pregabalin 75mg HS, Tab Empagliflozin 10mg OD, Continue Metformin 1000mg BD.',
        advice: 'Strict foot care inspection, diabetic shoe wear, repeat urine albumin-to-creatinine ratio in 3 months.',
        createdAt: '2026-09-07T08:05:00Z'
      }
    ],
    aiGeneratedSummary: `PATIENT CLINICAL INTAKE SUMMARY (PRE-CONSULTATION DRAFT)
Patient: Meena Devi | Age/Sex: 62Y / Female | ID: MED-2026-0782 | Token: G-115
ABHA Demo ID: 91-1190-7765-3321 | Department: General Medicine / Endocrinology

CHIEF COMPLAINT:
Progressive numbness, pins-and-needles paresthesia in both feet (stocking pattern) and uncontrolled thirst for 3 months.

HISTORY OF PRESENT ILLNESS:
62-year-old female with long-standing Type 2 Diabetes presents with bilateral burning and tingling sensation in the feet, worsening at night and disturbing sleep. Reports increased nocturnal urination (3 times/night) and polydipsia. No active plantar ulcers or foot trauma.

PAST MEDICAL & SURGICAL:
- Type 2 Diabetes Mellitus x 12 years (suboptimal compliance).
- Hypertension x 8 years.
- Bilateral Cataract Extraction with IOL (2022).

CURRENT MEDICATIONS & ALLERGIES:
- Metformin 1000mg BD, Glimepiride 2mg OD, Telmisartan 40mg OD.
- ALLERGY: Sulfa antibiotics (Cotrimoxazole) -> maculopapular rash.

DIGITIZED LABORATORY DATA (Aug 2026):
- HbA1c: 8.6 % (High).
- Fasting Glucose: 168 mg/dL | PP Glucose: 245 mg/dL (High).
- Urine Microalbumin: 45 mg/L (Elevated — indicates early diabetic nephropathy).
- Serum Creatinine: 1.05 mg/dL (Normal).

CLINICAL IMPRESSION & ALERTS:
Stocking neuropathy likely secondary to chronic hyperglycemia with emerging nephropathy. Requires sensory testing (10g monofilament) and treatment intensification.
*AI-generated extraction — physician verification required.*`
  }
];

export const INITIAL_ADMIN_STATS: AdminStats = {
  totalPatients: 142,
  todayPatients: 28,
  completedIntakes: 24,
  pendingConsultations: 16,
  urgentAlerts: 3,
  activeDoctors: 8,
  averageIntakeMinutes: 4.8,
  departmentBreakdown: [
    { department: 'General Medicine', count: 48 },
    { department: 'Cardiology', count: 32 },
    { department: 'AYUSH / Ayurveda', count: 26 },
    { department: 'Pulmonology', count: 18 },
    { department: 'Orthopedics', count: 12 },
    { department: 'Pediatrics', count: 6 }
  ],
  hourlyRegistrations: [
    { hour: '07:00', count: 3 },
    { hour: '08:00', count: 9 },
    { hour: '09:00', count: 12 },
    { hour: '10:00', count: 4 }
  ],
  languageDistribution: [
    { language: 'Hindi', count: 58 },
    { language: 'English', count: 42 },
    { language: 'Tamil', count: 16 },
    { language: 'Telugu', count: 12 },
    { language: 'Bengali', count: 8 },
    { language: 'Kannada', count: 6 }
  ]
};

export const CHIEF_COMPLAINT_PRESETS = [
  { id: 'chest_pain', label: 'Chest Pain / Discomfort', icon: 'Heart', department: 'Cardiology', alertRisk: 'high' },
  { id: 'fever', label: 'Fever & Chills', icon: 'Thermometer', department: 'General Medicine', alertRisk: 'moderate' },
  { id: 'breathing', label: 'Difficulty Breathing / Shortness of Breath', icon: 'Wind', department: 'Pulmonology', alertRisk: 'high' },
  { id: 'cough', label: 'Cough & Cold', icon: 'Activity', department: 'Pulmonology', alertRisk: 'low' },
  { id: 'abdominal', label: 'Abdominal / Stomach Pain', icon: 'CircleDot', department: 'General Medicine', alertRisk: 'moderate' },
  { id: 'headache', label: 'Severe Headache / Dizziness', icon: 'Zap', department: 'General Medicine', alertRisk: 'moderate' },
  { id: 'ayush_digest', label: 'Digestive Imbalance / Acidity / Bloating (AYUSH)', icon: 'Sparkles', department: 'AYUSH / Ayurveda', alertRisk: 'low' },
  { id: 'joint_pain', label: 'Joint / Knee / Back Pain', icon: 'Shield', department: 'Orthopedics', alertRisk: 'low' },
  { id: 'diabetic', label: 'Diabetes Follow-up / Tingling / High Sugar', icon: 'FileText', department: 'General Medicine', alertRisk: 'low' },
  { id: 'skin', label: 'Skin Rash / Itching / Allergies', icon: 'Eye', department: 'General Medicine', alertRisk: 'low' }
];

export const DEMO_PRESET_DOCUMENTS = [
  {
    type: 'Prescription' as const,
    title: 'Hospital Cardiology Prescription (Apollo)',
    fileName: 'Cardiology_OPD_Prescription.png',
    hospital: 'Apollo Hospitals Bannerghatta',
    date: '2025-11-14',
    diagnoses: ['Essential Hypertension', 'Elevated Serum Cholesterol'],
    medications: [
      { medicineName: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily morning' },
      { medicineName: 'Atorvastatin', dosage: '20 mg', frequency: 'Bedtime' }
    ],
    labs: [],
    ocrSnippet: 'R/x: Tab Amlodipine 5mg 1-0-0. Tab Atorvastatin 20mg 0-0-1. Regular BP monitoring advised.'
  },
  {
    type: 'Laboratory Report' as const,
    title: 'Comprehensive Lipid & Liver Panel (SRL)',
    fileName: 'Blood_Lipid_Panel_Report.png',
    hospital: 'SRL Diagnostics Central Lab',
    date: '2026-02-18',
    diagnoses: ['Hypercholesterolemia'],
    medications: [],
    labs: [
      { id: 'l1', testName: 'Total Cholesterol', result: '242 mg/dL', referenceRange: '< 200 mg/dL', status: 'Needs Review' as const },
      { id: 'l2', testName: 'LDL Cholesterol', result: '162 mg/dL', referenceRange: '< 100 mg/dL', status: 'Needs Review' as const },
      { id: 'l3', testName: 'Serum Triglycerides', result: '210 mg/dL', referenceRange: '< 150 mg/dL', status: 'Needs Review' as const },
      { id: 'l4', testName: 'HDL Cholesterol', result: '38 mg/dL', referenceRange: '> 40 mg/dL', status: 'Needs Review' as const },
      { id: 'l5', testName: 'Serum Creatinine', result: '0.92 mg/dL', referenceRange: '0.6 - 1.2 mg/dL', status: 'Normal' as const }
    ],
    ocrSnippet: 'SRL Diagnostics: Lipid profile shows elevated Total Cholesterol 242 mg/dL, LDL 162 mg/dL.'
  },
  {
    type: 'Laboratory Report' as const,
    title: 'HbA1c & Blood Glucose Report (Max Lab)',
    fileName: 'Diabetic_Evaluation_Report.png',
    hospital: 'Max Healthcare Lab',
    date: '2026-08-28',
    diagnoses: ['Uncontrolled Glycemia', 'Microalbuminuria'],
    medications: [],
    labs: [
      { id: 'l6', testName: 'HbA1c (Glycated Hemoglobin)', result: '8.6 %', referenceRange: '< 5.7 %', status: 'Needs Review' as const },
      { id: 'l7', testName: 'Fasting Blood Sugar', result: '168 mg/dL', referenceRange: '70 - 100 mg/dL', status: 'Needs Review' as const },
      { id: 'l8', testName: 'Postprandial Blood Sugar', result: '245 mg/dL', referenceRange: '< 140 mg/dL', status: 'Needs Review' as const },
      { id: 'l9', testName: 'Urine Microalbumin', result: '45 mg/L', referenceRange: '< 20 mg/L', status: 'Needs Review' as const }
    ],
    ocrSnippet: 'HbA1c 8.6% indicates sub-optimal diabetic control over past 3 months.'
  },
  {
    type: 'Previous Consultation' as const,
    title: 'AYUSH Ayurveda Consultation Record',
    fileName: 'Ayurveda_DashaPariksha_Record.png',
    hospital: 'National Institute of Ayurveda OPD',
    date: '2026-05-20',
    diagnoses: ['Agnimandya', 'Krura Koshtha', 'Vata-Pitta Prakriti'],
    medications: [
      { medicineName: 'Avipattikar Churna', dosage: '3 g', frequency: 'Twice daily with warm water' },
      { medicineName: 'Triphala Kwath', dosage: '20 ml', frequency: 'At bedtime' }
    ],
    labs: [],
    ocrSnippet: 'Pariksha: Agni Vishama, Koshtha Krura. Prescribed Avipattikar Churna and Pathya Ahara regimen.'
  }
];

export const SAMPLE_DOCUMENTS = DEMO_PRESET_DOCUMENTS.map((doc, idx) => ({
  id: `sample-doc-${idx + 1}`,
  patientId: 'demo-patient',
  documentType: doc.type,
  fileName: doc.fileName,
  documentDate: doc.date,
  hospitalOrClinic: doc.hospital,
  doctorName: 'Attending Physician',
  ocrText: doc.ocrSnippet,
  extractedText: doc.ocrSnippet,
  extractedDiagnoses: doc.diagnoses,
  extractedMedications: doc.medications.map(m => ({ ...m, dosage: m.dosage, frequency: m.frequency })),
  extractedInvestigations: doc.labs.map(l => ({ ...l })),
  extractedProcedures: [],
  confidenceScore: 96,
  uploadedAt: new Date().toISOString(),
  processingState: 'Completed',
  verificationStatus: 'Pending Doctor Verification'
}));

