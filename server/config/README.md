# Ayrshare Integration Configuration

This directory contains configuration files for the Ayrshare social media integration.

## Private Key Setup

The Ayrshare integration requires an RSA private key for authentication. This key is stored in `server/config/ayrshare.key`.

### Development Setup
1. Copy `ayrshare.key.example` to `ayrshare.key`
2. Replace the placeholder with your actual RSA private key

### Deployment Setup
When deploying to production:
1. Ensure the `server/config/ayrshare.key` file exists in your deployment environment
2. The file should contain your RSA private key in the following format:
```
-----BEGIN RSA PRIVATE KEY-----
YOUR_ACTUAL_PRIVATE_KEY
-----END RSA PRIVATE KEY-----
```

### Security Considerations
- Keep your private key secure and never commit it to version control
- The key file should have restricted permissions (chmod 600)
- In production, consider using a secure secrets management system

## Usage

The private key is loaded by the `ayrshare.ts` utility module which provides the following functions:
- `readPrivateKey()`: Reads the private key from the file
- `signData(data: string)`: Signs data using the private key
- `createAyrshareHeaders()`: Creates authorization headers for Ayrshare API requests
- `generateNonce()`: Generates a unique nonce for API requests

### Example

```typescript
import { createAyrshareHeaders } from '../utils/ayrshare';

// Create headers for an Ayrshare API request
const headers = createAyrshareHeaders();

// Use the headers in a fetch request
const response = await fetch('https://api.ayrshare.com/api/endpoint', {
  method: 'POST',
  headers,
  body: JSON.stringify(data)
});
```

## Troubleshooting

If you encounter issues with the Ayrshare integration:
1. Verify that the key file exists at `server/config/ayrshare.key`
2. Check that the key is in the correct format
3. Ensure the file has the correct permissions
4. Check server logs for any key-related errors 