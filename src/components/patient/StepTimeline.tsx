import React, { useState } from 'react';
import { TimelineEvent } from '../../types';
import { 
  Clock, 
  Calendar, 
  FileText, 
  Plus, 
  CheckCircle2, 
  Activity, 
  Stethoscope, 
  Pill, 
  AlertCircle 
} from 'lucide-react';

interface StepTimelineProps {
  timeline: TimelineEvent[];
  onAddEvent?: (ev: TimelineEvent) => void;
  onNext: () => void;
  onBack: () => void;
}

export const StepTimeline: React.FC<StepTimelineProps> = ({
  timeline,
  onAddEvent,
  onNext,
  onBack,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(timeline[0] || null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Form fields for new milestone
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newCategory, setNewCategory] = useState<TimelineEvent['category']>('Consultation');
  const [newFacility, setNewFacility] = useState('');
  const [newSummary, setNewSummary] = useState('');

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const event: TimelineEvent = {
      id: `ev-${Date.now()}`,
      title: newTitle.trim(),
      date: newDate,
      category: newCategory,
      facility: newFacility.trim() || 'General OPD Clinic',
      summary: newSummary.trim() || 'Patient documented clinical history record.',
    };

    if (onAddEvent) {
      onAddEvent(event);
    }
    setSelectedEvent(event);
    setIsAddingEvent(false);
    setNewTitle('');
    setNewFacility('');
    setNewSummary('');
  };

  const filteredTimeline = timeline.filter(t => {
    if (filterCategory === 'All') return true;
    return t.category === filterCategory;
  });

  const getCategoryIcon = (category: TimelineEvent['category']) => {
    switch (category) {
      case 'Investigation':
        return <Activity className="w-4 h-4 text-blue-600" />;
      case 'Medication':
        return <Pill className="w-4 h-4 text-emerald-600" />;
      case 'Surgery':
        return <AlertCircle className="w-4 h-4 text-purple-600" />;
      case 'Consultation':
      default:
        return <Stethoscope className="w-4 h-4 text-teal-600" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
              Chronological Synthesis
            </span>
            <h3 className="text-2xl font-black text-slate-900 font-display mt-1">
              Patient Medical Journey & Timeline
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Interactive clinical timeline compiled from uploaded documents, past hospital records, and today's intake.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddingEvent(!isAddingEvent)}
            className="px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddingEvent ? 'Close Form' : 'Add Past Milestone'}</span>
          </button>
        </div>

        {/* Modal / Inline Add Milestone Form */}
        {isAddingEvent && (
          <form onSubmit={handleSaveMilestone} className="mb-6 p-5 bg-teal-50/60 border-2 border-teal-300 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-teal-200">
              <h4 className="font-extrabold text-teal-900 text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-700" />
                <span>Add Historical Medical Milestone</span>
              </h4>
              <span className="text-[11px] text-teal-700 font-medium">Self-Reported History</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Milestone Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2021 Left Knee Arthroscopy or Diagnosed with HTN"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-hidden focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Date / Year *
                </label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-hidden focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-hidden focus:border-teal-500"
                >
                  <option value="Consultation">Consultation / OPD</option>
                  <option value="Surgery">Surgery / Procedure</option>
                  <option value="Investigation">Investigation / Lab / Imaging</option>
                  <option value="Medication">Medication / Prescription Started</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Hospital / Clinic Facility
                </label>
                <input
                  type="text"
                  placeholder="e.g. AIIMS Delhi, Fortis Clinic"
                  value={newFacility}
                  onChange={e => setNewFacility(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-hidden focus:border-teal-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Clinical Summary & Outcome
                </label>
                <textarea
                  rows={2}
                  placeholder="Details of diagnosis, treatment, discharge condition, or findings..."
                  value={newSummary}
                  onChange={e => setNewSummary(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-hidden focus:border-teal-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-teal-200">
              <button
                type="button"
                onClick={() => setIsAddingEvent(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                Save Milestone to Timeline
              </button>
            </div>
          </form>
        )}

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6">
          <span className="text-xs font-bold text-slate-400 mr-1">Filter:</span>
          {['All', 'Surgery', 'Consultation', 'Investigation', 'Medication'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filterCategory === cat
                  ? 'bg-teal-600 text-white shadow-2xs font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Timeline Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Vertical Stepper List */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative pl-6 border-l-2 border-teal-200 space-y-6">
              {filteredTimeline.length === 0 ? (
                <div className="text-xs text-slate-400 py-6">
                  No milestones found in the selected filter category.
                </div>
              ) : (
                filteredTimeline.map((item, idx) => {
                  const isSelected = selectedEvent?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedEvent(item)}
                      className="relative group cursor-pointer"
                    >
                      {/* Circle marker */}
                      <div
                        className={`absolute -left-[31px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected
                            ? 'border-teal-600 bg-teal-600 text-white ring-4 ring-teal-100'
                            : 'border-teal-400 bg-white group-hover:border-teal-600'
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-teal-600'}`} />
                      </div>

                      <div
                        className={`p-4 rounded-2xl border transition-all ${
                          isSelected
                            ? 'bg-teal-50/70 border-teal-600 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-teal-800 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-teal-600" />
                            {item.date}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                            {item.category}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-sm text-slate-900 mb-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Event Detail Panel */}
          <div className="lg:col-span-6">
            {selectedEvent ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sticky top-24 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                      {getCategoryIcon(selectedEvent.category)}
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                        Milestone Detail
                      </span>
                      <span className="font-mono text-xs font-bold text-teal-800">
                        {selectedEvent.date}
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-teal-100 text-teal-800">
                    {selectedEvent.category}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">
                    {selectedEvent.title}
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
                    {selectedEvent.summary}
                  </p>
                </div>

                {selectedEvent.facility && (
                  <div className="text-xs text-slate-600">
                    <strong className="text-slate-800">Healthcare Facility / Hospital:</strong> {selectedEvent.facility}
                  </div>
                )}

                {selectedEvent.doctorName && (
                  <div className="text-xs text-slate-600">
                    <strong className="text-slate-800">Physician / Specialist:</strong> Dr. {selectedEvent.doctorName}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
        >
          &larr; Back to Documents
        </button>

        <button
          type="button"
          id="btn-step-timeline-continue"
          onClick={onNext}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
        >
          Review Clinical Summary &rarr;
        </button>
      </div>
    </div>
  );
};
