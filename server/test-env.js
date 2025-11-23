import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Current working directory:', process.cwd());
console.log('Script directory:', __dirname);

// Try to read the .env file directly
try {
  const envPath = path.resolve(process.cwd(), '.env');
  console.log('Looking for .env file at:', envPath);
  const envExists = fs.existsSync(envPath);
  console.log('.env file exists:', envExists);
  
  if (envExists) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    console.log('.env file content length:', envContent.length);
    console.log('First few characters:', envContent.substring(0, 20) + '...');
  }
} catch (error) {
  console.error('Error reading .env file:', error);
}

// Try to load with dotenv
const result = dotenv.config();
console.log('dotenv.config() result:', result);

// Check if DATABASE_URL is set
console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'is set' : 'is NOT set'); 