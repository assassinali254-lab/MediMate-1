# Overview

MediMate is a comprehensive medication management application designed to help users track their medication schedules, monitor adherence, and maintain their health routine. The application features a mobile-first design with capabilities for adding medications, tracking doses, viewing medication history, pill identification, automated missed dose detection, and managing settings. Built as a full-stack web application with a React frontend and Express backend, it provides real-time medication tracking, reminder functionality, and intelligent missed dose monitoring with both browser notifications and in-app alerts.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client application is built with React 18 and TypeScript, utilizing a component-based architecture with modern hooks and state management patterns. The UI is crafted using shadcn/ui components built on top of Radix UI primitives, providing accessible and customizable interface elements. Styling is handled through Tailwind CSS with a comprehensive design system including dark mode support, custom color schemes, and responsive layouts optimized for mobile devices.

The application uses Wouter for lightweight client-side routing, organizing the interface into distinct pages: Dashboard, Add Medicine, Pill Identification, History, and Settings. State management is handled through TanStack Query (React Query) for server state synchronization, with custom hooks abstracting data fetching logic. Local storage is utilized for user preferences and settings persistence.

Key architectural decisions include:
- Mobile-first responsive design with a maximum width container
- Component composition pattern with reusable UI primitives
- Custom hook pattern for business logic abstraction
- Form validation using React Hook Form with Zod schema validation
- Comprehensive notification system with browser notifications and in-app alerts
- Automated missed dose detection with persistent alerts and localStorage backup
- Real-time monitoring system that checks for missed doses every 5 minutes

## Backend Architecture
The server is built with Express.js and TypeScript, following a layered architecture pattern. The application uses a pluggable storage interface (`IStorage`) allowing for different persistence implementations - currently featuring an in-memory storage implementation with plans for database integration.

The API follows RESTful conventions with endpoints for:
- Medication CRUD operations
- Medication log tracking
- Daily status aggregation

Database schema is defined using Drizzle ORM with PostgreSQL as the target database, featuring two main entities: medications and medication logs. The schema supports complex medication scheduling with JSON-stored time arrays, duration tracking, and comprehensive logging.

Key architectural decisions include:
- Repository pattern implementation through storage interfaces
- Middleware-based request logging and error handling
- Schema-first API design with Zod validation
- Separation of concerns between routes, storage, and business logic

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes:

**Medications Table**: Stores medication information including name, dosage, frequency patterns, scheduled times (as JSON array), duration settings, and active status tracking.

**Medication Logs Table**: Records individual dose events with status tracking (taken/missed/pending), scheduled vs actual timing, and date-based organization for historical analysis.

The current implementation includes a memory-based storage layer for development, with database migrations configured through Drizzle Kit for production deployment.

## External Dependencies

### Database and ORM
- **PostgreSQL**: Primary database with Neon serverless hosting
- **Drizzle ORM**: Type-safe database operations and migrations
- **Drizzle Kit**: Database migration management

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first styling with custom design system
- **Shadcn/UI**: Pre-built component library with consistent design patterns
- **Lucide React**: Icon system with comprehensive symbol coverage

### State Management and Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime schema validation for forms and API contracts

### Development and Build Tools
- **Vite**: Fast development server and build tool with HMR
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundling for production builds

### Additional Integrations
- **Date-fns**: Date manipulation and formatting utilities
- **Wouter**: Lightweight client-side routing
- **Replit Integration**: Development environment optimization with error overlays and cartographer plugin for enhanced debugging

## Notification and Alert System

The application features a comprehensive notification system designed to work across different environments:

**Browser Notifications**: When supported, the app uses the Web Notifications API to send medication reminders and missed dose alerts directly to the user's desktop/mobile device.

**In-App Alert System**: For environments where browser notifications aren't supported (like Replit's webview), the app falls back to an in-app alert system that displays persistent notification banners at the top of the screen.

**Missed Dose Detection**: The `MissedDoseChecker` service automatically monitors for missed doses by:
- Running background checks every 5 minutes
- Marking doses as missed if they're 15+ minutes overdue
- Creating medication logs for missed doses
- Triggering both browser notifications and in-app alerts
- Storing persistent alerts in localStorage for reliability

**Alert Management**: Users can dismiss individual alerts, and the system automatically cleans up old alerts after 7 days to maintain performance.

The application is designed for easy deployment on Replit with automatic database provisioning and environment configuration.