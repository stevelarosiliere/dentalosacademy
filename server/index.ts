import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
// Force server reload for KLAP enhancement
import { setupVite, serveStatic, log } from "./vite";
import session from "express-session";
import { storage } from "./storage";
import passport from "passport";
import { setupAuth } from "./auth";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import dotenv from 'dotenv';
import cors from 'cors';

// Load environment variables from .env file
dotenv.config();

const app = express();

// Set production environment for deployment
const isProduction = process.env.NODE_ENV === 'production' || process.env.REPLIT_DEPLOYMENT === 'true';
if (isProduction) {
  process.env.NODE_ENV = 'production';
}

// Create a separate router for handling Stripe webhooks
const stripeWebhookRouter = express.Router();

// Configure raw body parser ONLY for the webhook route
stripeWebhookRouter.use(express.raw({ type: 'application/json' }));

// Configure raw body parser for webhook endpoint
app.use('/webhook/api', express.raw({ type: 'application/json' }));

// Then configure regular body parsing for all other routes with maximum limits
app.use((req, res, next) => {
  if (req.originalUrl === '/webhook/api') {
    next();
  } else {
    express.json({ limit: '100mb' })(req, res, next);
  }
});
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Set request timeout to handle large uploads in production
if (isProduction) {
  app.use((req, res, next) => {
    // Set timeout to 10 minutes for large file uploads
    req.setTimeout(600000); // 10 minutes
    res.setTimeout(600000); // 10 minutes
    next();
  });
}

// Trust first proxy to ensure proper session handling
app.set('trust proxy', 1);

// Create PostgreSQL session store
const PostgresSessionStore = connectPg(session);
const sessionStore = new PostgresSessionStore({
  pool,
  createTableIfMissing: true,
  tableName: 'session'
});

// Add security headers and HTTPS redirect for production
if (isProduction) {
  app.use((req, res, next) => {
    // Only force HTTPS redirect if not on Replit's shield system
    const isReplitShield = req.header('host')?.includes('replit.') || 
                          req.header('x-forwarded-host')?.includes('replit.');
    
    if (!isReplitShield && req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    
    // Only set HSTS for custom domains, not Replit URLs
    if (!isReplitShield) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    
    // Set large file upload headers for Replit's reverse proxy
    res.setHeader('X-Proxy-Max-Temp-File-Size', '104857600'); // 100MB in bytes
    res.setHeader('X-Proxy-Max-Request-Size', '104857600'); // 100MB in bytes
    
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
}

// Add CORS middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (isProduction) {
      const allowedOrigins = [
        'https://creatoros.ca',
        'http://creatoros.ca', // Allow HTTP during SSL provisioning
        /https:\/\/.*\.replit\.app$/,
        /https:\/\/.*\.replit\.dev$/
      ];
      
      const isAllowed = allowedOrigins.some(allowed => {
        if (typeof allowed === 'string') {
          return origin === allowed;
        }
        return allowed.test(origin);
      });
      
      if (isAllowed) {
        return callback(null, true);
      } else {
        return callback(new Error('Not allowed by CORS'));
      }
    } else {
      // Development mode
      return callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Initialize session with secure settings
app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: isProduction, // Enable secure cookies in production
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}));

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// Add minimal logging middleware for webhooks only
app.use((req, res, next) => {
  if (req.originalUrl === '/webhook/api') {
    console.log("[Stripe Webhook]", {
      path: req.path,
      method: req.method,
      contentType: req.headers['content-type'],
      timestamp: new Date().toISOString()
    });
  }
  next();
});

// Setup auth routes and handlers
setupAuth(app);

// Register routes
const server = registerRoutes(app);

// Start Stripe event monitoring
import './check-event';

// Enhanced error handling middleware with crash prevention
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  console.error("❌ Server Error:", {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
    userAgent: req.get('User-Agent'),
    ip: req.ip
  });
  
  // Prevent server crashes by always responding
  if (!res.headersSent) {
    res.status(500).json({ 
      error: err.message || "Internal Server Error",
      timestamp: new Date().toISOString()
    });
  }
});

// Global uncaught exception handler to prevent crashes
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  });
  // Don't exit the process, just log the error
});

// Global unhandled promise rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit the process, just log the error
});

// Configure production vs development mode
const getPort = () => {
  if (process.env.PORT) return parseInt(process.env.PORT);
  if (isProduction) return 3000;
  return 5000; // Always use port 5000 for development
};

const PORT = getPort();

async function startServer() {
  if (isProduction) {
    console.log('🚀 Dental OS Austin - Production Mode');
    console.log(`Port: ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    serveStatic(app);
  } else {
    await setupVite(app, server);
  }

  // Start the server with better error handling
  const startServerOnPort = (port: number, retryCount = 0) => {
    const httpServer = server.listen(port, '0.0.0.0', () => {
      console.log(`✅ Dental OS Austin running on port ${port} - ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'} mode`);
      
      // Configure server timeouts for large file uploads in production
      if (isProduction) {
        httpServer.timeout = 600000; // 10 minutes
        httpServer.keepAliveTimeout = 600000; // 10 minutes
        httpServer.headersTimeout = 610000; // 10 minutes + 10 seconds
        console.log('🔧 Production server configured for large file uploads (10min timeout, 100MB limit)');
      }
    }).on('error', (e: any) => {
      if (e.code === 'EADDRINUSE') {
        if (retryCount < 3) {
          const nextPort = port + 1;
          console.log(`Port ${port} is in use, trying port ${nextPort}...`);
          setTimeout(() => startServerOnPort(nextPort, retryCount + 1), 1000);
        } else {
          console.log(`❌ Unable to find available port after ${retryCount} attempts`);
          process.exit(1);
        }
      } else {
        console.log(`❌ Server error: ${e.message}`);
        process.exit(1);
      }
    });
  };

  startServerOnPort(PORT);
}

// Start the server with proper error handling
startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});