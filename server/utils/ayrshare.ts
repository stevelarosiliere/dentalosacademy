import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

// Fix for ES modules: get __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the private key file
const PRIVATE_KEY_PATH = path.join(__dirname, '../config/ayrshare-private-key.pem');

/**
 * Reads the RSA private key from the file or environment variable
 * @returns The private key as a string or null if not available
 */
export function getPrivateKey(): string | null {
  try {
    // First try to get from environment variable
    if (process.env.AYRSHARE_PRIVATE_KEY) {
      console.log('Private key loaded from environment variable');
      return process.env.AYRSHARE_PRIVATE_KEY;
    }

    // Then try to read from file
    if (fs.existsSync(PRIVATE_KEY_PATH)) {
      const key = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');
      console.log('Private key loaded from file, length:', key.length);
      return key;
    }

    console.warn('Ayrshare private key not found in environment or file. Ayrshare features will be disabled.');
    return null;
  } catch (error) {
    console.error('Error reading private key:', error);
    return null;
  }
}

/**
 * Signs data with the RSA private key for Ayrshare API authentication
 * @param data The data to sign
 * @returns The signature as a base64 encoded string or null if private key is not available
 */
export function signData(data: string): string | null {
  try {
    const privateKey = getPrivateKey();
    if (!privateKey) {
      return null;
    }
    const sign = crypto.createSign('SHA256');
    sign.update(data);
    return sign.sign(privateKey, 'base64');
  } catch (error) {
    console.error('Error signing data:', error);
    return null;
  }
}

/**
 * Creates an authorization header for Ayrshare API requests
 * @param timestamp The current timestamp
 * @param nonce A random nonce
 * @returns The authorization header value or null if signing fails
 */
export function createAuthHeader(timestamp: number, nonce: string): string | null {
  const data = `${timestamp}.${nonce}`;
  const signature = signData(data);
  if (!signature) {
    return null;
  }
  return `Bearer ${signature}`;
}

/**
 * Generates a random nonce for API requests
 * @returns A random nonce string
 */
export function generateNonce(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Creates headers for Ayrshare API requests
 * @returns Headers object with authorization and other required headers, or null if not available
 */
export function createAyrshareHeaders(): Record<string, string> | null {
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = generateNonce();
  const authHeader = createAuthHeader(timestamp, nonce);
  
  if (!authHeader) {
    return null;
  }
  
  return {
    'Authorization': authHeader,
    'Content-Type': 'application/json',
    'X-Timestamp': timestamp.toString(),
    'X-Nonce': nonce
  };
} 