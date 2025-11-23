# Replit Deployment Tips for Large Apps

## Code-Splitting Issues

If you're seeing deployment hang at "Created Repl (cache) layer" or similar messages, you may be encountering code-splitting issues with your bundle size. Here are some solutions:

### 1. Use the Custom Deployment Script

Run the custom deployment script we've created instead of using the Replit deploy button:

```bash
./deploy-production.sh
```

### 2. Optimize React Components

- Use React.lazy() and Suspense to dynamically load components only when needed
- Convert large components into lazy-loaded components:

```javascript
// Before
import LargeComponent from './LargeComponent';

// After
const LargeComponent = React.lazy(() => import('./LargeComponent'));

// Then use with Suspense
<Suspense fallback={<div>Loading...</div>}>
  <LargeComponent />
</Suspense>
```

### 3. Reduce Bundle Size

- Remove unused imports
- Use tree-shaking compatible imports (avoid importing entire libraries)
- Consider replacing heavy libraries with lighter alternatives

### 4. Optimize Image Assets

- Compress images before importing
- Use appropriate format (WebP for photos, SVG for icons)
- Consider lazy-loading images

### 5. Additional Tips

- Set NODE_ENV=production for all production builds
- Ensure you're using PORT=3000 as specified in the Replit configuration
- Restart your Replit environment before deployment
- Make sure you're not running multiple server instances simultaneously

## Manual Deployment Steps

If all else fails, try deploying manually:

1. Stop all running processes 
2. Clean the environment:
   ```
   rm -rf node_modules dist
   ```
3. Install only production dependencies:
   ```
   npm install --only=production
   ```
4. Build the application:
   ```
   NODE_ENV=production npm run build
   ```
5. Start the production server:
   ```
   PORT=3000 NODE_ENV=production node dist/index.js
   ```