
import React, { useState } from 'react';
import { useLicense } from '../hooks/useLicense';
import { ControlButton } from './ControlButton';
import { KeyIcon } from './Icons';

interface LicenseManagerProps {
  license: ReturnType<typeof useLicense>;
}

export const LicenseManager: React.FC<LicenseManagerProps> = ({ license }) => {
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleActivate = async () => {
    setError('');
    setSuccess('');
    if (!keyInput) {
      setError('Please enter a license key.');
      return;
    }
    const success = await license.activateLicense(keyInput);
    if (success) {
      setSuccess('License activated successfully!');
      setKeyInput('');
    } else {
      setError('Invalid or expired license key. Please check the key and try again.');
    }
  };
  
  const getStatusColor = () => {
    switch (license.status) {
      case 'PRO':
        return 'text-green-600';
      case 'TRIAL':
        return 'text-blue-600';
      case 'TRIAL_EXPIRED':
      case 'PRO_EXPIRED':
        return 'text-red-600';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 shadow-sm w-80 text-sm">
      <h3 className="font-bold text-slate-800 mb-2">License Management</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-600">Status:</span>
          <span className={`font-semibold ${getStatusColor()}`}>{license.tier}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Days Left:</span>
          <span className="font-semibold text-slate-800">{license.daysLeft ?? 'N/A'}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">User ID:</span>
          <span className="font-mono bg-slate-200 px-2 py-0.5 rounded text-xs text-slate-900">{license.uniqueUserID}</span>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-200">
        <label htmlFor="license-key" className="block text-slate-700 font-semibold mb-1">
          Activate Subscription
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            id="license-key"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Enter license key..."
            className="flex-grow p-2 border border-slate-300 rounded-md shadow-sm text-xs focus:ring-blue-500 focus:border-blue-500"
            aria-label="License Key"
          />
          <ControlButton onClick={handleActivate} variant="primary" aria-label="Activate Subscription" className="!px-3">
            <KeyIcon />
          </ControlButton>
        </div>
        {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
        {success && <p className="text-green-600 text-xs mt-1">{success}</p>}
      </div>
    </div>
  );
};
