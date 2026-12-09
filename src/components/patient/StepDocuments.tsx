import React, { useState, useRef } from 'react';
import { MedicalDocument, InvestigationItem } from '../../types';
import { SAMPLE_DOCUMENTS } from '../../data/mockData';
import { requestDocumentExtraction } from '../../services/api';
import { saveDocumentToDB } from '../../services/database';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Sparkles, 
  Camera, 
  Eye, 
  ShieldCheck, 
  FileCheck2,
  RefreshCw,
  Info
} from 'lucide-react';

interface StepDocumentsProps {
  documents: MedicalDocument[];
  patientId?: string;
  onChange: (docs: MedicalDocument[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export const StepDocuments: React.FC<StepDocumentsProps> = ({
  documents,
  patientId = 'PAT-CURRENT',
  onChange,
  onNext,
  onBack,
}) => {
  const [processingState, setProcessingState] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<MedicalDocument | null>(documents[0] || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulated animated multi-stage processing pipeline
  const processDocument = async (docData: Partial<MedicalDocument>) => {
    setProcessingState('Uploading Document...');
    await new Promise(r => setTimeout(r, 600));

    setProcessingState('OCR Processing (Analyzing image & text)...');
    await new Promise(r => setTimeout(r, 700));

    setProcessingState('Extracting Clinical Entities (Rx, Labs, ICD)...');
    await new Promise(r => setTimeout(r, 800));

    setProcessingState('Structuring & Normalizing to Health Record...');
    try {
      const extracted = await requestDocumentExtraction({
        documentType: docData.documentType || 'Prescription',
        ocrText: docData.extractedText || '',
        fileName: docData.fileName || 'document.pdf',
      });

      const newDoc: MedicalDocument = {
        id: `doc-${Date.now()}`,
        patientId: 'PAT-CURRENT',
        fileName: docData.fileName || 'Uploaded_Medical_Record.pdf',
        documentType: docData.documentType || 'Lab Report',
        uploadedAt: new Date().toISOString(),
        extractedText: docData.extractedText || extracted.summaryNotes || '',
        confidenceScore: extracted.confidenceScore || 95,
        hospitalOrClinic: extracted.hospitalOrClinic || docData.hospitalOrClinic || 'Hospital Clinic',
        doctorName: extracted.doctorName || 'Attending Physician',
        documentDate: extracted.documentDate || new Date().toISOString().split('T')[0],
        extractedDiagnoses: extracted.extractedDiagnoses || [],
        extractedMedications: extracted.extractedMedications || [],
        extractedInvestigations: extracted.extractedInvestigations || [],
        extractedProcedures: extracted.extractedProcedures || [],
        processingState: 'Completed',
        verificationStatus: 'Pending Doctor Verification',
      };

      // Persist document to Supabase
      saveDocumentToDB(patientId, newDoc).catch(err => console.warn('Error saving doc to DB:', err));

      const updatedList = [newDoc, ...documents];
      onChange(updatedList);
      setActiveDoc(newDoc);
    } catch (e) {
      console.warn('Doc extraction fallback:', e);
    } finally {
      setProcessingState(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    processDocument({
      fileName: file.name,
      documentType: file.type.includes('image') ? 'Prescription' : 'Lab Report',
      extractedText: `File scan: ${file.name} uploaded via Kiosk.`,
    });
  };

  const handleLoadSample = (sample: MedicalDocument) => {
    processDocument({
      fileName: sample.fileName,
      documentType: sample.documentType,
      hospitalOrClinic: sample.hospitalOrClinic,
      doctorName: sample.doctorName,
      extractedText: sample.extractedText,
    });
  };

  const handleDelete = (id: string) => {
    const updated = documents.filter(d => d.id !== id);
    onChange(updated);
    if (activeDoc?.id === id) {
      setActiveDoc(updated[0] || null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
              Medical Document Digitization
            </span>
            <h3 className="text-2xl font-black text-slate-900 font-display mt-1">
              Upload or Scan Previous Medical Records
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Prescriptions, lab reports, discharge summaries, or imaging slips are automatically extracted for your doctor.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*,application/pdf"
              className="hidden"
            />
            <button
              type="button"
              id="btn-upload-manual-doc"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Scan via Kiosk</span>
            </button>
          </div>
        </div>

        {/* 1-Click Demo Documents for Instant Testing */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl mb-6">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
            One-Click Sample Documents (Test AI OCR Extraction):
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {SAMPLE_DOCUMENTS.map(sample => (
              <button
                key={sample.id}
                type="button"
                id={`btn-sample-doc-${sample.id}`}
                onClick={() => handleLoadSample(sample)}
                className="p-3 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-400 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="font-bold text-xs text-slate-800 group-hover:text-teal-800 line-clamp-1">
                  {sample.fileName}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {sample.documentType} &bull; {sample.hospitalOrClinic}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Animated Processing State Indicator */}
        {processingState && (
          <div className="p-5 bg-teal-50 border-2 border-teal-500/50 rounded-2xl mb-6 animate-in fade-in flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">
                ClinIQ AI Vision Engine
              </span>
              <p className="text-sm font-extrabold text-teal-950 font-mono">
                {processingState}
              </p>
            </div>
          </div>
        )}

        {/* Main Document Viewer & Extraction Table */}
        {documents.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No documents uploaded yet</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Drag and drop previous prescriptions or click one of the sample test documents above to see AI extraction in action.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Document list tabs */}
            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Digitized Files ({documents.length})
              </span>
              <div className="space-y-2">
                {documents.map(doc => {
                  const isSelected = activeDoc?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setActiveDoc(doc)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-teal-50/80 border-teal-600 shadow-xs'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FileCheck2 className={`w-5 h-5 ${isSelected ? 'text-teal-600' : 'text-slate-400'}`} />
                        <div>
                          <div className="font-bold text-xs text-slate-800 line-clamp-1">{doc.fileName}</div>
                          <div className="text-[11px] text-slate-500">{doc.hospitalOrClinic}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(doc.id);
                        }}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Extraction Inspector */}
            <div className="lg:col-span-8">
              {activeDoc ? (
                <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{activeDoc.fileName}</h4>
                      <p className="text-xs text-slate-500">
                        {activeDoc.hospitalOrClinic} &bull; Dr. {activeDoc.doctorName} &bull; Date: {activeDoc.documentDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                        Confidence: {activeDoc.confidenceScore}%
                      </span>
                      <span className="px-2.5 py-0.5 text-[11px] font-bold bg-blue-100 text-blue-800 rounded-full">
                        {activeDoc.documentType}
                      </span>
                    </div>
                  </div>

                  {/* Extracted Lab Values Table */}
                  {activeDoc.extractedInvestigations && activeDoc.extractedInvestigations.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                        Extracted Lab Investigations & Biomarkers:
                      </span>
                      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-3">Test</th>
                              <th className="py-2.5 px-3">Result</th>
                              <th className="py-2.5 px-3">Reference Range</th>
                              <th className="py-2.5 px-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {activeDoc.extractedInvestigations.map((inv, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/60">
                                <td className="py-2.5 px-3 font-semibold text-slate-900">{inv.testName}</td>
                                <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{inv.result}</td>
                                <td className="py-2.5 px-3 text-slate-500 font-mono">{inv.referenceRange}</td>
                                <td className="py-2.5 px-3">
                                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                    inv.status === 'Critical'
                                      ? 'bg-red-100 text-red-700 border border-red-200'
                                      : inv.status === 'Needs Review'
                                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {inv.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Extracted Medications */}
                  {activeDoc.extractedMedications && activeDoc.extractedMedications.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                        Extracted Medications:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeDoc.extractedMedications.map((m, idx) => (
                          <div key={idx} className="p-2.5 bg-white rounded-xl border border-slate-200 text-xs">
                            <span className="font-bold text-slate-900 block">{m.medicineName}</span>
                            <span className="text-slate-500">{m.dosage} &bull; {m.frequency}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Disclaimer notice */}
                  <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                    <Info className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      *AI-generated extraction — physician verification required before clinical decisions.*
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
        >
          &larr; Back to Symptoms / AYUSH
        </button>

        <button
          type="button"
          id="btn-step-docs-continue"
          onClick={onNext}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
        >
          Continue to Medical Timeline &rarr;
        </button>
      </div>
    </div>
  );
};
