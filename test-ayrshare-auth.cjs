const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const fetch = require('node-fetch');

// Path to the private key file
const PRIVATE_KEY_PATH = path.join(__dirname, 'server/config/ayrshare-private-key.pem');

function getPrivateKey() {
  try {
    return fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');
  } catch (error) {
    throw new Error(`Failed to read private key: ${error.message}`);
  }
}

function signData(data) {
  const privateKey = getPrivateKey();
  const sign = crypto.createSign('SHA256');
  sign.update(data);
  return sign.sign(privateKey, 'base64');
}

function generateNonce() {
  return crypto.randomBytes(16).toString('hex');
}

function createAuthHeader(timestamp, nonce) {
  const dataToSign = `${timestamp}${nonce}`;
  const signature = signData(dataToSign);
  return `RSA-SHA256 t=${timestamp}&n=${nonce}&s=${signature}`;
}

function createAyrshareHeaders() {
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = generateNonce();
  
  return {
    'Authorization': createAuthHeader(timestamp, nonce),
    'Content-Type': 'application/json'
  };
}

async function testAyrshareAuth() {
  try {
    console.log('Testing Ayrshare RSA authentication...');
    const headers = createAyrshareHeaders();
    console.log('Headers created successfully');
    
    const response = await fetch('https://api.ayrshare.com/api/profiles', {
      method: 'GET',
      headers: headers
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers));
    
    const data = await response.text();
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✓ RSA authentication working correctly');
    } else {
      console.log('✗ Authentication failed');
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testAyrshareAuth();