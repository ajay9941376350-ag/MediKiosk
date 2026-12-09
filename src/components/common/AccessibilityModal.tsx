import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { X, Eye, Sliders, Check, RotateCcw, Sparkles } from 'lucide-react';

interface AccessibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSetting, resetSettings } = useAccessibility();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div 
        id="modal-accessibility-settings"
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 relative"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Accessibility Preferences</h3>
              <p className="text-xs text-slate-500">Customize display & touch for comfort</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Option 1: Large Text */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
            <div>
              <span className="text-sm font-bold text-slate-900 block">Large Text</span>
              <span className="text-xs text-slate-500">Increases font sizing across kiosk screens</span>
            </div>
            <button
              id="toggle-accessibility-large-text"
              type="button"
              role="switch"
              aria-checked={settings.largeText}
              onClick={() => updateSetting('largeText', !settings.largeText)}
              className={`w-12 h-7 rounded-full transition-colors flex items-center p-1 cursor-pointer ${
                settings.largeText ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {/* Option 2: High Contrast */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
            <div>
              <span className="text-sm font-bold text-slate-900 block">High Contrast</span>
              <span className="text-xs text-slate-500">Accentuates borders and text legibility</span>
            </div>
            <button
              id="toggle-accessibility-high-contrast"
              type="button"
              role="switch"
              aria-checked={settings.highContrast}
              onClick={() => updateSetting('highContrast', !settings.highContrast)}
              className={`w-12 h-7 rounded-full transition-colors flex items-center p-1 cursor-pointer ${
                settings.highContrast ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {/* Option 3: Reduced Motion */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
            <div>
              <span className="text-sm font-bold text-slate-900 block">Reduced Motion</span>
              <span className="text-xs text-slate-500">Disables animations and motion effects</span>
            </div>
            <button
              id="toggle-accessibility-reduced-motion"
              type="button"
              role="switch"
              aria-checked={settings.reducedMotion}
              onClick={() => updateSetting('reducedMotion', !settings.reducedMotion)}
              className={`w-12 h-7 rounded-full transition-colors flex items-center p-1 cursor-pointer ${
                settings.reducedMotion ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {/* Option 4: Large Touch Targets */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
            <div>
              <span className="text-sm font-bold text-slate-900 block">Large Touch Targets</span>
              <span className="text-xs text-slate-500">Expands tap areas for elderly patients</span>
            </div>
            <button
              id="toggle-accessibility-large-touch"
              type="button"
              role="switch"
              aria-checked={settings.largeTouchTargets}
              onClick={() => updateSetting('largeTouchTargets', !settings.largeTouchTargets)}
              className={`w-12 h-7 rounded-full transition-colors flex items-center p-1 cursor-pointer ${
                settings.largeTouchTargets ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={resetSettings}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
