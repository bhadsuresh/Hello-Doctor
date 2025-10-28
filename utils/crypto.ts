
// Helper to convert ArrayBuffer to hex string
function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Secret key is split into parts for obfuscation
const s1 = 'MySuper';
const s2 = 'Secret';
const s3 = 'Licensing';
const s4 = 'Key!';

/**
 * Reconstructs and returns the full secret key.
 */
export const getSecret = () => s1 + s2 + s3 + s4; // "MySuperSecretLicensingKey!"

/**
 * Creates an HMAC-SHA256 signature for the given data.
 * @param data The string data to sign.
 * @param secret The secret key.
 * @returns A promise that resolves to the hex-encoded signature.
 */
export async function createSignature(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await window.crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return bufferToHex(signature);
}

/**
 * Verifies a full license key string.
 * @param key The license key (e.g., "USER-ID|YYYY-MM-DD.signature").
 * @param userId The current user's unique ID.
 * @param secret The secret key for verification.
 * @returns A promise that resolves to an object with validity status and expiry date.
 */
export async function verifyLicenseKey(key: string, userId: string, secret: string): Promise<{isValid: boolean, expiryDate: Date | null}> {
  try {
    const parts = key.split('.');
    if (parts.length !== 2) return { isValid: false, expiryDate: null };

    const [data, signature] = parts;
    
    const dataParts = data.split('|');
     if (dataParts.length !== 2) return { isValid: false, expiryDate: null };

    const [keyUserId, expiryDateStr] = dataParts;
    
    if (keyUserId !== userId) {
      console.error("User ID mismatch in license key.");
      return { isValid: false, expiryDate: null };
    }

    const calculatedSignature = await createSignature(data, secret);

    // Constant-time comparison is not strictly necessary here but good practice.
    // However, a simple string comparison is sufficient for this use case.
    if (calculatedSignature.toLowerCase() !== signature.toLowerCase()) {
      console.error("Signature mismatch.");
      return { isValid: false, expiryDate: null };
    }
    
    const expiryDate = new Date(expiryDateStr);
    if (isNaN(expiryDate.getTime())) {
      console.error("Invalid expiry date in license key.");
      return { isValid: false, expiryDate: null };
    }

    return { isValid: true, expiryDate: expiryDate };
  } catch (e) {
    console.error("Error verifying license key:", e);
    return { isValid: false, expiryDate: null };
  }
}
