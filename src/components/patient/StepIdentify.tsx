import React from 'react';
import { PatientDemographics, Gender } from '../../types';
import { User, Phone, MapPin, CreditCard, Sparkles, Building2, Calendar } from 'lucide-react';

interface StepIdentifyProps {
  data: PatientDemographics;
  onChange: (updated: Partial<PatientDemographics>) => void;
  onNext: () => void;
}

export const StepIdentify: React.FC<StepIdentifyProps> = ({ data, onChange, onNext }) => {
  const handleQuickFill = (presetType: 'new' | 'existing_cardio' | 'existing_ayush') => {
    if (presetType === 'new') {
      onChange({
        name: 'Siddharth Nair',
        age: 38,
        dob: '1988-03-14',
        gender: 'Male',
        phone: '+91 98451 90812',
        address: 'HSR Layout Sector 2, Bengaluru',
        abhaDemoId: '91-4402-9182-3301',
        patientId: 'MED-NEW-8841',
        isExistingPatient: false,
        department: 'General Medicine',
      });
    } else if (presetType === 'existing_cardio') {
      onChange({
        name: 'Ravi Kumar',
        age: 48,
        dob: '1978-04-12',
        gender: 'Male',
        phone: '+91 98450 12345',
        address: 'Plot 42, Green Glen Layout, Bengaluru',
        abhaDemoId: '91-4521-8890-1234',
        patientId: 'MED-2026-0891',
        isExistingPatient: true,
        department: 'Cardiology',
      });
    } else {
      onChange({
        name: 'Priya Sharma',
        age: 34,
        dob: '1992-06-25',
        gender: 'Female',
        phone: '+91 94120 78901',
        address: 'Sector 14, Gurugram, Haryana',
        abhaDemoId: '91-3312-9901-5678',
        patientId: 'MED-2026-0914',
        isExistingPatient: false,
        department: 'AYUSH / Ayurveda',
      });
    }
  };

  const departments = [
    'General Medicine',
    'Cardiology',
    'AYUSH / Ayurveda',
    'Pulmonology',
    'Orthopedics',
    'Pediatrics',
    'Emergency & Triage',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.name.trim()) {
      alert('Please enter patient name.');
      return;
    }
    onNext();
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Top note */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-xs text-amber-900 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold block mb-0.5">Privacy Notice for Demonstration Prototype:</strong>
          <span>
            Please DO NOT enter real Aadhaar or government biometric credentials. Use the synthetic demo ABHA ID and pre-filled identifiers provided below for testing.
          </span>
        </div>
      </div>

      {/* Quick Autofill Buttons for rapid evaluation */}
      <div className="mb-6 p-4 bg-slate-100/80 rounded-2xl border border-slate-200">
        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
          Demo Quick-Fill Presets:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleQuickFill('existing_cardio')}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-teal-50 hover:text-teal-700 border border-slate-300 transition-colors cursor-pointer"
          >
            Ravi Kumar (48M &bull; Cardiology)
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('existing_ayush')}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-amber-50 hover:text-amber-800 border border-slate-300 transition-colors cursor-pointer"
          >
            Priya Sharma (34F &bull; AYUSH / Ayurveda)
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('new')}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-blue-50 hover:text-blue-700 border border-slate-300 transition-colors cursor-pointer"
          >
            Siddharth Nair (38M &bull; New Patient)
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Existing vs New Patient Toggle */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Patient Registration Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChange({ isExistingPatient: false })}
              className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                !data.isExistingPatient
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>New Patient Registration</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({ isExistingPatient: true })}
              className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                data.isExistingPatient
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>Existing Hospital Patient</span>
            </button>
          </div>
        </div>

        {/* Identifiers Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ABHA Demo ID (Ayushman Bharat Health Account)
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={data.abhaDemoId}
                onChange={e => onChange({ abhaDemoId: e.target.value })}
                placeholder="e.g. 91-4521-8890-1234"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
              />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">Demo format: 14-digit synthetic number</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Hospital Patient ID / UHID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={data.patientId}
                onChange={e => onChange({ patientId: e.target.value })}
                placeholder="e.g. MED-2026-0891"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
              />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">Assigned by OPD counter or kiosk</span>
          </div>
        </div>

        {/* Demographic Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Patient Full Name *
            </label>
            <input
              type="text"
              required
              value={data.name}
              onChange={e => onChange({ name: e.target.value })}
              placeholder="e.g. Ravi Kumar"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Age (Years) *
            </label>
            <input
              type="number"
              min={1}
              max={120}
              required
              value={data.age || ''}
              onChange={e => onChange({ age: parseInt(e.target.value) || 0 })}
              placeholder="48"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
            />
          </div>
        </div>

        {/* DOB & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Date of Birth
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="date"
                value={data.dob}
                onChange={e => onChange({ dob: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Gender
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Male', 'Female', 'Other'] as Gender[]).map(g => (
                <button
                  type="button"
                  key={g}
                  onClick={() => onChange({ gender: g })}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    data.gender === g
                      ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Contact & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                value={data.phone}
                onChange={e => onChange({ phone: e.target.value })}
                placeholder="+91 98450 12345"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              OPD Department *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <select
                value={data.department}
                onChange={e => onChange({ department: e.target.value })}
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden cursor-pointer"
              >
                {departments.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Address / City
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={data.address}
              onChange={e => onChange({ address: e.target.value })}
              placeholder="e.g. Bengaluru, Karnataka"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            id="btn-step-identify-continue"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
          >
            Continue to Consent &rarr;
          </button>
        </div>
      </form>
    </div>
  );
};
