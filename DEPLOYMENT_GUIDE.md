# Creator OS Deployment Guide

## Deployment Method 1: Using the Replit Deployment Button

1. Make sure all your changes are committed and pushed
2. Click the "Deploy" button in the Replit interface
3. Wait for the deployment process to complete
4. Your app will be accessible at your-repl-name.replit.app

## Deployment Method 2: Manual Deployment

If the automatic deployment doesn't work, follow these steps:

1. Stop the development server 
2. Run the build process:
   ```
   npm run build
   ```
3. Start the production server:
   ```
   PORT=3000 NODE_ENV=production node dist/index.js
   ```

## Deployment Method 3: Using deploy.sh

1. Make the script executable (if not already):
   ```
   chmod +x deploy.sh
   ```
2. Run the deployment script:
   ```
   ./deploy.sh
   ```

## Troubleshooting

### Port Conflicts
If you encounter port conflicts when deploying:

1. Try using a different port by setting the PORT environment variable:
   ```
   PORT=3001 NODE_ENV=production node dist/index.js
   ```

2. Check if any other processes are using the target port:
   ```
   lsof -i :3000
   ```

3. Kill any conflicting processes:
   ```
   pkill -f node
   ```

### Build Issues
If the build process fails:

1. Check for TypeScript errors:
   ```
   npm run check
   ```

2. Verify that all dependencies are properly installed:
   ```
   npm install
   ```

### Other Issues
For any other deployment issues:

1. Check the server logs for specific error messages
2. Verify that all environment variables are properly set
3. Confirm that the database connection is working
4. Make sure you're running the server with the production NODE_ENV flag

## Environment Variables
Make sure these environment variables are properly set in production:

- PORT: The port to run the server on (default: 3000)
- NODE_ENV: Should be set to 'production'
- DATABASE_URL: Connection string for your PostgreSQL database
- Any API keys required for the application (including AYRSHARE_API_KEY)