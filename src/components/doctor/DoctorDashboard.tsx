import React, { useState, useEffect } from 'react';
import { PatientRecord, Department, PatientStatus } from '../../types';
import { fetchPatients } from '../../services/api';
import { PatientDetailModal } from './PatientDetailModal';
import { 
  Stethoscope, 
  Users, 
  Clock, 
  AlertOctagon, 
  CheckCircle2, 
  Search, 
  Filter, 
  ChevronRight, 
  RefreshCw, 
  FileText,
  ShieldCheck,
  Building2,
  Sparkles
} from 'lucide-react';

interface DoctorDashboardProps {
  onOpenPatientIntake: () => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ onOpenPatientIntake }) => {
  const [allPatients, setAllPatients] = useState<PatientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [activePatient, setActivePatient] = useState<PatientRecord | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const loadPatients = async () => {
    setIsLoading(true);
    try {
      const data = await fetchPatients({
        department: selectedDept !== 'All' ? selectedDept : undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
      });
      setAllPatients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, [selectedDept, selectedStatus]);

  // Real-time search filter across multiple fields
  const filteredPatients = allPatients.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const nameMatch = p.demographics.name.toLowerCase().includes(q);
    const tokenMatch = p.tokenNumber.toLowerCase().includes(q);
    const idMatch = p.demographics.patientId.toLowerCase().includes(q);
    const abhaMatch = p.demographics.abhaDemoId.toLowerCase().includes(q);
    const complaintMatch = p.chiefComplaint.primaryComplaint.toLowerCase().includes(q);
    const deptMatch = p.department.toLowerCase().includes(q);
    const medMatch = p.medications.some(m => m.name.toLowerCase().includes(q));
    const condMatch = p.medicalHistory.conditions.some(c => c.toLowerCase().includes(q));
    return nameMatch || tokenMatch || idMatch || abhaMatch || complaintMatch || deptMatch || medMatch || condMatch;
  });

  // Keyboard navigation handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activePatient) {
        if (e.key === 'Escape') {
          setActivePatient(null);
        }
        return;
      }
      if (filteredPatients.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredPatients.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredPatients.length) % filteredPatients.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredPatients[selectedIndex]) {
          setActivePatient(filteredPatients[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredPatients, selectedIndex, activePatient]);

  // Text highlighter helper
  const highlightMatch = (text: string, query: string): React.ReactNode => {
    if (!query.trim() || !text) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-amber-200 text-slate-900 rounded-xs px-0.5 font-bold">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Metrics calculations
  const waitingCount = allPatients.filter(p => p.status === 'Waiting').length;
  const completedHistoriesCount = allPatients.filter(p => p.status === 'History Completed').length;
  const urgentCount = allPatients.filter(p => p.status === 'Urgent' || (p.alerts && p.alerts.length > 0)).length;
  const totalConsultsToday = allPatients.filter(p => p.status === 'Consultation Completed').length;

  const departments = ['All', 'Cardiology', 'General Medicine', 'AYUSH / Ayurveda', 'Pulmonology', 'Pediatrics'];
  const statuses = ['All', 'Waiting', 'History Completed', 'Needs Review', 'Urgent', 'Consultation Completed'];

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              Doctor Clinical Cockpit
            </span>
            <span className="text-xs text-slate-500 font-mono">OPD Counter Desk #1 &bull; Dr. Vikram Sen</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight font-display">
            Physician Intake Review & Consultation Queue
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadPatients}
            disabled={isLoading}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Queue</span>
          </button>

          <button
            type="button"
            onClick={onOpenPatientIntake}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Kiosk Intake</span>
          </button>
        </div>
      </div>

      {/* 5 High-Impact Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Waiting in Queue</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-slate-900 font-display">
            {waitingCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Awaiting physical consult</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Histories Ready</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-3xl font-black text-teal-700 font-display">
            {completedHistoriesCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Pre-consultation compiled</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/40 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-red-700 uppercase tracking-wider">Urgent Triage</span>
            <AlertOctagon className="w-4 h-4 text-red-600 animate-pulse" />
          </div>
          <div className="text-3xl font-black text-red-700 font-display">
            {urgentCount}
          </div>
          <span className="text-[11px] text-red-600/80 mt-1 block">Red-flag priority flagged</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Intake Time</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-black text-slate-900 font-display">
            4.8 <span className="text-sm font-bold text-slate-500">min</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Patient kiosk completion</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Today</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-blue-700 font-display">
            {totalConsultsToday}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Consultations concluded</span>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search patient name, token, UHID, ABHA ID, medication, or complaint..."
            className="w-full pl-10 pr-24 py-2 rounded-xl border border-slate-300 text-xs focus:border-teal-500 outline-hidden"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-[11px] font-bold text-slate-400 hover:text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Keyboard shortcut indicator */}
        <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <span>Keys:</span>
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-slate-700 font-bold shadow-3xs">↑</kbd>
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-slate-700 font-bold shadow-3xs">↓</kbd>
          <span>to select,</span>
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-slate-700 font-bold shadow-3xs">Enter</kbd>
          <span>to open</span>
        </div>

        {/* Department filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Department:</span>
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-hidden cursor-pointer"
          >
            {departments.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Status:</span>
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-hidden cursor-pointer"
          >
            {statuses.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Patients Queue Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Token #</th>
                <th className="py-3.5 px-4">Patient Information</th>
                <th className="py-3.5 px-4">Chief Complaint</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Intake Status</th>
                <th className="py-3.5 px-4">Triage / Alert</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No patients match current filters or search criteria.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p, idx) => {
                  const hasAlert = p.status === 'Urgent' || (p.alerts && p.alerts.length > 0);
                  const isSelectedRow = idx === selectedIndex;
                  return (
                    <tr 
                      key={p.id}
                      onClick={() => {
                        setSelectedIndex(idx);
                        setActivePatient(p);
                      }}
                      className={`transition-colors cursor-pointer group ${
                        isSelectedRow ? 'bg-teal-50/80 ring-1 ring-inset ring-teal-400' : 'hover:bg-teal-50/40'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-xs bg-slate-100 group-hover:bg-teal-100 text-slate-800 group-hover:text-teal-900 px-2.5 py-1 rounded-lg transition-colors">
                          #{highlightMatch(p.tokenNumber, searchQuery)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-sm text-slate-900 group-hover:text-teal-800 transition-colors">
                          {highlightMatch(p.demographics.name, searchQuery)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {p.demographics.age}Y &bull; {p.demographics.gender} &bull; {highlightMatch(p.demographics.patientId, searchQuery)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-slate-800 truncate">
                          {highlightMatch(p.chiefComplaint.primaryComplaint, searchQuery)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Severity: {p.chiefComplaint.severity}/10 &bull; {p.chiefComplaint.duration}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-700">
                          {highlightMatch(p.department, searchQuery)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.status === 'Urgent'
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : p.status === 'History Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.status === 'Consultation Completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {p.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {hasAlert ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                            <AlertOctagon className="w-3.5 h-3.5 text-red-500" />
                            <span>Urgent Alert</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Normal</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePatient(p);
                          }}
                          className="px-3 py-1.5 bg-slate-100 group-hover:bg-teal-600 group-hover:text-white text-slate-700 rounded-xl font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Review Dossier</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Dossier Detail Modal */}
      {activePatient && (
        <PatientDetailModal
          patient={activePatient}
          isOpen={Boolean(activePatient)}
          onClose={() => setActivePatient(null)}
          onPatientUpdated={(updated) => {
            setActivePatient(updated);
            setAllPatients(prev => prev.map(p => p.id === updated.id ? updated : p));
          }}
        />
      )}
    </div>
  );
};
