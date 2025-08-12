# Overview

This is a comprehensive textile business management application built with React/TypeScript on the frontend and Express.js/Node.js on the backend. The system manages various aspects of a textile manufacturing business including sales invoicing, purchase management, inventory tracking for different textile products (yarn, gray fabric, beams, sarees), customer/vendor relationships, and financial reporting. The application uses PostgreSQL for data persistence with Drizzle ORM for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with shadcn/ui component library for a modern, accessible interface
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with clear resource-based endpoints
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with proper HTTP status codes

## Database Layer
- **Database**: PostgreSQL as the primary database
- **ORM**: Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL for cloud deployment
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Data Validation**: Drizzle-Zod integration for runtime schema validation

## Key Data Models
- **Core Entities**: Customers, Vendors, Products with category-based classification
- **Transaction Models**: Sales Invoices, Purchase Entries, Bank/Cash Transactions
- **Inventory Management**: Product stock tracking with minimum stock levels
- **Financial Tracking**: Outstanding amounts, payment status, GST calculations

## Authentication & Session Management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Security**: CORS configuration and secure session handling

## Development & Build Process
- **Development Server**: Vite dev server with HMR for frontend, tsx for backend development
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Shared TypeScript types between frontend and backend via shared schema
- **Code Quality**: TypeScript strict mode enabled across the entire codebase

# External Dependencies

## Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon cloud database
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **drizzle-kit**: Database migration and schema management tool
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Frontend Libraries
- **@tanstack/react-query**: Server state management and data fetching
- **@radix-ui/***: Headless UI components for accessibility and functionality
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation and schema definition
- **wouter**: Lightweight routing library
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional className utility

## Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **tsx**: TypeScript execution environment for Node.js
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

## UI Enhancement
- **date-fns**: Date manipulation utilities
- **embla-carousel-react**: Carousel/slider component
- **cmdk**: Command palette component
- **lucide-react**: Icon library

## Backend Framework
- **express**: Web application framework for Node.js
- **cors**: Cross-origin resource sharing middleware
- **helmet**: Security middleware for Express apps