
import { useState, useEffect, useCallback } from 'react';
import { verifyLicenseKey, getSecret } from '../utils/crypto';

const TRIAL_DAYS = 3;
const PRO_DAYS = 30;

type LicenseStatus = 'UNINITIALIZED' | 'TRIAL' | 'TRIAL_EXPIRED' | 'PRO' | 'PRO_EXPIRED';
type LicenseTier = 'Free Trial' | 'Pro Tier' | 'Expired';

const LS_KEYS = {
  USER_ID: 'voice_rx_user_id',
  TRIAL_START: 'voice_rx_trial_start',
  LICENSE_KEY: 'voice_rx_license_key',
};

// Obfuscation part 1: A piece of the secret is stored here.
const keyPieceA = "MySuper"; 

export const useLicense = () => {
  const [status, setStatus] = useState<LicenseStatus>('UNINITIALIZED');
  const [tier, setTier] = useState<LicenseTier>('Free Trial');
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [uniqueUserID, setUniqueUserID] = useState<string | null>(null);
  const [isRecordDisabled, setIsRecordDisabled] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const calculateState = useCallback(async (userId: string) => {
    const storedKey = localStorage.getItem(LS_KEYS.LICENSE_KEY);
    
    // Obfuscation part 2: Another piece of the secret.
    const keyPieceB = getSecret().substring(keyPieceA.length);
    const secret = keyPieceA + keyPieceB;

    if (storedKey) {
      const { isValid, expiryDate } = await verifyLicenseKey(storedKey, userId, secret);
      if (isValid && expiryDate) {
        const now = new Date();
        const timeLeft = expiryDate.getTime() - now.getTime();
        
        if (timeLeft > 0) {
          const days = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
          setStatus('PRO');
          setTier('Pro Tier');
          setDaysLeft(days);
          setIsRecordDisabled(false);
          setMessage(null);
          return;
        } else {
          setStatus('PRO_EXPIRED');
          setTier('Expired');
          setDaysLeft(0);
          setIsRecordDisabled(true);
          setMessage('Your subscription has expired. Please enter a new license key to renew.');
          return;
        }
      }
    }

    // Fallback to trial logic if no valid key
    const trialStartStr = localStorage.getItem(LS_KEYS.TRIAL_START);
    if (trialStartStr) {
      const trialStartDate = new Date(trialStartStr);
      const now = new Date();
      const trialTimeElapsed = now.getTime() - trialStartDate.getTime();
      const trialDaysElapsed = trialTimeElapsed / (1000 * 60 * 60 * 24);

      if (trialDaysElapsed < TRIAL_DAYS) {
        setStatus('TRIAL');
        setTier('Free Trial');
        setDaysLeft(Math.ceil(TRIAL_DAYS - trialDaysElapsed));
        setIsRecordDisabled(false);
        setMessage(null);
      } else {
        setStatus('TRIAL_EXPIRED');
        setTier('Expired');
        setDaysLeft(0);
        setIsRecordDisabled(true);
        setMessage(`Your free trial is over. Please subscribe for Pro Tier at just $19/month. Email your payment receipt and User ID (${userId}) to us to get a license key.`);
      }
    }
  }, []);

  useEffect(() => {
    let userId = localStorage.getItem(LS_KEYS.USER_ID);
    if (!userId) {
      userId = 'USER-' + [...Array(8)].map(() => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join('');
      localStorage.setItem(LS_KEYS.USER_ID, userId);
    }
    setUniqueUserID(userId);

    let trialStart = localStorage.getItem(LS_KEYS.TRIAL_START);
    if (!trialStart) {
      trialStart = new Date().toISOString();
      localStorage.setItem(LS_KEYS.TRIAL_START, trialStart);
    }
    
    calculateState(userId);
  }, [calculateState]);

  const activateLicense = useCallback(async (key: string): Promise<boolean> => {
    const userId = localStorage.getItem(LS_KEYS.USER_ID);
    if (!userId) return false;

    const secret = getSecret(); // Full key from crypto util
    const { isValid, expiryDate } = await verifyLicenseKey(key, userId, secret);
    
    if (isValid && expiryDate && expiryDate.getTime() > new Date().getTime()) {
      localStorage.setItem(LS_KEYS.LICENSE_KEY, key);
      await calculateState(userId);
      return true;
    }
    return false;
  }, [calculateState]);

  return { status, tier, daysLeft, uniqueUserID, isRecordDisabled, activateLicense, message };
};
