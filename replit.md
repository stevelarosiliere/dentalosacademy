# Ready Player Create - Social Media Management Platform

## Overview
Ready Player Create is a comprehensive social media management platform designed to streamline content creation, scheduling, analytics, and social media automation. It leverages AI-powered features to enhance user capabilities. The platform aims to provide a robust solution for managing a diverse set of social media channels, including Twitter, Facebook, Instagram, LinkedIn, YouTube, and TikTok, with a focus on delivering authentic data and a professional user experience. Its vision is to empower users with advanced tools for content distribution and performance analysis, addressing the growing needs of digital marketers and content creators.

## User Preferences
- Focus on clean, professional social media management interface
- Prioritize authentic data from connected social accounts
- Maintain stable, production-ready codebase

## System Architecture

### UI/UX Decisions
The platform features a clean and professional interface with a focus on modern aesthetics. This includes:
- **Styling**: Tailwind CSS with a custom theme, emphasizing a modern black/white theme with purple and grey accents.
- **Components**: Radix UI primitives and Shadcn UI components for a sleek glass-morphism design with transparent backgrounds, gradient borders, and smooth hover animations.
- **Layout**: Optimized for compact design with efficient spacing, smaller text/icon sizes, and responsive grid layouts for various content types.
- **Interaction**: Features like real-time streaming chat, interactive video players, and visual feedback for selections.

### Technical Implementations
**Frontend:**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation

**Backend:**
- **Runtime**: Node.js 20 with TypeScript
- **Framework**: Express.js (middleware for authentication, rate limiting, CORS)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js (local and Google OAuth strategies)
- **Session Management**: PostgreSQL-based session store with express-session

### Feature Specifications
- **Multi-Platform Social Media Integration**: Supports Twitter, Facebook, Instagram, LinkedIn, YouTube, TikTok, Threads.
- **Content Management**: Features content creation, UTC-based scheduling, and a content calendar.
- **Analytics & Reporting**: Cross-platform performance tracking, post analytics (views, likes, comments, shares, engagement rates), and real-time data display.
- **AI Agents**: Integration of various AI agents for tasks like competitor analysis (YouTube, TikTok, Twitter), lead scraping, and custom image model training, with real-time metric display.
- **File Management**: Robust media upload (video, audio, image) and transformation capabilities.
- **Messaging**: Multi-platform social messaging interface with real-time updates, archiving, and send/reply functionality.
- **Video Generation**: Integration with HeyGen for AI avatar video creation, including status tracking, thumbnails, and playback.

### System Design Choices
- **Data Flow**: OAuth for social account connection, Ayrshare API for content scheduling, analytics collection, and media handling. Authentication through Passport.js with persistent sessions.
- **Large File Support**: Configured for large media uploads (up to 5GB) across the stack (Express, Multer, Nginx) for production readiness.
- **API Design**: RESTful APIs with clear endpoints for social media actions, analytics, and AI agent interactions.
- **Database Schema**: Comprehensive schemas for users, social profiles, content, analytics, and specific AI agent data.
- **Deployment**: Optimized for Replit deployment with Vite for frontend and ESBuild for backend bundling, ensuring a single port (3000) for production.

## External Dependencies

### Social Media & Content APIs
- **Ayrshare**: Core API for multi-platform social media posting, scheduling, messaging, and analytics.
- **Google OAuth**: Used for social login integration.
- **HeyGen**: AI video generation.
- **Replicate**: AI model training (e.g., custom image models).

### Infrastructure
- **Neon Database**: PostgreSQL hosting for production database.
- **Cloudinary**: Media storage and processing.
- **n8n**: Workflow automation for AI agents (Chief Management Agent, Chief Operating Officer).

### Development Tools
- **Drizzle Kit**: For database migrations and schema management.
- **ESBuild**: Server-side code bundling.
- **Replit**: Primary development and deployment environment.