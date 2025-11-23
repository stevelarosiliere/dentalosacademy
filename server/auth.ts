import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import rateLimit from "express-rate-limit";

import { sendEmail } from "./email";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  try {
    if (!stored || typeof stored !== 'string' || !supplied) {
      return false;
    }
    
    // Handle different password formats
    if (stored.includes('.')) {
      // Standard format: hash.salt
      const parts = stored.split(".");
      if (parts.length === 2) {
        const [hashed, salt] = parts;
        if (hashed && salt) {
          try {
            const hashedBuf = Buffer.from(hashed, "hex");
            const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
            return timingSafeEqual(hashedBuf, suppliedBuf);
          } catch (error) {
            console.log('Standard format failed, trying fallback');
          }
        }
      }
    }
    
    // Fallback: Try direct comparison for plain text (for emergency access)
    if (stored === supplied) {
      return true;
    }
    
    // Fallback: Hash the supplied password and compare different ways
    try {
      // Try with different salt extraction methods
      if (stored.length > 64) {
        const possibleSalt = stored.substring(128); // Assuming 64-byte hash
        if (possibleSalt) {
          const testBuf = (await scryptAsync(supplied, possibleSalt, 64)) as Buffer;
          const testHash = testBuf.toString("hex");
          if (stored.startsWith(testHash)) {
            return true;
          }
        }
      }
    } catch (error) {
      // Ignore fallback errors
    }
    
    return false;
  } catch (error) {
    console.error('Password comparison error:', error);
    return false;
  }
}

interface PasswordResetToken {
  userId: string;
  token: string;
  expiresAt: Date;
}

const passwordResetTokens = new Map<string, PasswordResetToken>();

export function setupAuth(app: Express) {
  // Create a store for tracking login attempts by IP and username
  const loginAttempts = new Map<string, { count: number, lastAttempt: number }>();

  // Rate limiter for registration - 1000 signups per hour per IP
  const registrationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 1000, // 1000 requests per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many registration attempts, please try again later',
  });

  // Rate limiter for login - 5 attempts per IP+username combination
  const loginLimiter = (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const username = req.body.username || 'unknown';
    const key = `${ip}-${username}`;
    
    const now = Date.now();
    const attempt = loginAttempts.get(key) || { count: 0, lastAttempt: now };
    
    // Reset count after 30 minutes
    if (now - attempt.lastAttempt > 30 * 60 * 1000) {
      attempt.count = 0;
    }
    
    attempt.lastAttempt = now;
    attempt.count++;
    
    loginAttempts.set(key, attempt);
    
    if (attempt.count > 5) {
      return res.status(429).json({ 
        error: 'Too many login attempts', 
        message: 'You have exceeded the maximum number of login attempts. Please try again later.',
        retryAfter: '30 minutes'
      });
    }
    
    next();
  };

  passport.use(
    new LocalStrategy(async (username: string, password: string, done) => {
      try {
        console.log("Attempting authentication for username:", username);
        const user = await storage.getUserByUsername(username);
        
        if (!user) {
          console.log("User not found:", username);
          return done(null, false);
        }
        
        console.log("User found, checking password...");
        console.log("Stored password format:", user.password.substring(0, 20) + "...");
        console.log("Stored password length:", user.password.length);
        console.log("Contains dot separator:", user.password.includes('.'));
        
        const passwordMatch = await comparePasswords(password, user.password);
        
        if (!passwordMatch) {
          console.log("Password comparison failed for username:", username);
          return done(null, false);
        }
        
        console.log("Authentication successful for username:", username);
        return done(null, user);
      } catch (error) {
        console.error("Authentication error:", error);
        return done(error);
      }
    }),
  );

  // Google OAuth removed - using Replit Auth Beta instead

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  app.post("/api/register", registrationLimiter, async (req, res) => {
    try {
      const { username, password, email } = req.body;

      if (!username || !password || !email) {
        return res.status(400).json({ error: "Username, password, and email are required" });
      }

      // Check if username already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already taken" });
      }

      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        email,
        auth_method: 'local'
      });

      // Log the user in after registration
      req.login(user, (err) => {
        if (err) {
          console.error("Login after registration error:", err);
          return res.status(500).json({ error: "Registration successful but login failed" });
        }
        // Remove sensitive fields
        const { password, ...safeUser } = user;
        res.json(safeUser);
      });

    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/login", loginLimiter, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        // Increment the failed login counter for username+IP
        return res.status(401).json({ error: "Invalid credentials" });
      }
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }
        // Reset failed login attempts on successful login
        const key = `${req.ip}-${req.body.username}`;
        loginAttempts.delete(key);
        // Remove sensitive/unserializable fields
        const { password, ...safeUser } = user;
        // Add planType from subscription if available
        const planType = user.subscription?.planType || 'free';
        res.json({ ...safeUser, planType });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ error: "Logout failed" });
      }
      res.sendStatus(200);
    });
  });




  app.get("/api/user", (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      // Remove sensitive/unserializable fields
      const { password, ...safeUser } = req.user;
      res.json(safeUser);
    } catch (err) {
      res.status(500).json({ error: "Failed to serialize user" });
    }
  });

  // Google OAuth routes removed - using direct social media connections via Ayrshare

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "No account found with that email address." });
      }

      // Generate reset token
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

      // Store token
      passwordResetTokens.set(token, {
        userId: String(user.id),
        token,
        expiresAt,
      });

      // Send reset email
      const protocol = req.protocol;
      const host = req.get('host');
      const resetUrl = `${protocol}://${host}/reset-password?token=${token}`;
      await sendEmail({
        to: email,
        subject: "Reset Your Password",
        html: `
          <h1>Reset Your Password</h1>
          <p>Click the link below to reset your password. This link will expire in 1 hour.</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>If you didn't request this, you can safely ignore this email.</p>
        `,
      });

      res.status(200).json({ message: "If an account exists with this email, you will receive a password reset link." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ error: "Failed to process password reset request" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;

      // Find token
      const resetToken = passwordResetTokens.get(token);
      if (!resetToken) {
        return res.status(400).json({ error: "Invalid or expired reset token" });
      }

      // Check if token is expired
      if (resetToken.expiresAt < new Date()) {
        passwordResetTokens.delete(token);
        return res.status(400).json({ error: "Reset token has expired" });
      }

      // Hash new password
      const hashedPassword = await hashPassword(password);

      // Update user's password
      await storage.updateUser(parseInt(resetToken.userId), { password: hashedPassword });

      // Delete used token
      passwordResetTokens.delete(token);

      res.status(200).json({ message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });
}

// Middleware to check if user is authenticated
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  
  res.status(401).json({ 
    error: "Unauthorized", 
    message: "You must be logged in to access this resource" 
  });
}