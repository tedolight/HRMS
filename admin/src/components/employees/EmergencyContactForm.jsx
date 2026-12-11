import React from 'react';

export const EmergencyContactForm = ({ data, onChange }) => {
  const contact = data.emergencyContact || {};

  const handleFieldChange = (field, value) => {
    onChange('emergencyContact', {
      ...contact,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
        Emergency Contact Information
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Contact Person Name
          </label>
          <input
            type="text"
            value={contact.name || ''}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            placeholder="Full Name"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Relationship
          </label>
          <input
            type="text"
            value={contact.relation || ''}
            onChange={(e) => handleFieldChange('relation', e.target.value)}
            placeholder="e.g. Spouse / Sibling / Parent"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Emergency Phone
          </label>
          <input
            type="tel"
            value={contact.phone || ''}
            onChange={(e) => handleFieldChange('phone', e.target.value)}
            placeholder="+251 91 000 0000"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default EmergencyContactForm;
