# Tech Stack Documentation

This document outlines the technology stack used in our Campus Placement Management System and explains the rationale behind each technology choice.

## Frontend Technologies

### Core Framework
- **React 18.3.1** - Modern UI library with hooks and concurrent features
  - *Why*: Industry standard, excellent ecosystem, component-based architecture, strong TypeScript support
- **TypeScript 5.9.2** - Static type checking for JavaScript
  - *Why*: Improved developer experience, better code quality, early error detection, enhanced IDE support
- **Vite 7.1.2** - Fast build tool and development server
  - *Why*: Lightning-fast HMR, optimized builds, excellent TypeScript support, modern ES modules

### UI Framework & Styling
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
  - *Why*: Rapid development, consistent design system, small bundle size, excellent customization
- **Radix UI** - Unstyled, accessible UI primitives
  - *Why*: Accessibility-first, headless components, full keyboard navigation, ARIA compliance
- **shadcn/ui** - Pre-built components using Radix UI + Tailwind
  - *Why*: Beautiful default styling, customizable, copy-paste components, consistent design language
- **Framer Motion 12.23.12** - Animation library
  - *Why*: Smooth animations, gesture support, layout animations, excellent React integration

### State Management & Data Fetching
- **TanStack Query 5.84.2** - Server state management
  - *Why*: Caching, background updates, optimistic updates, excellent developer tools
- **React Hook Form** - Form state management
  - *Why*: Minimal re-renders, built-in validation, excellent TypeScript support
- **Zod 3.25.76** - Schema validation
  - *Why*: Type-safe validation, excellent TypeScript integration, runtime safety

### Routing & Navigation
- **React Router DOM 6.30.1** - Client-side routing
  - *Why*: Standard React routing solution, nested routes, data loading, excellent TypeScript support

### Specialized Libraries
- **Three.js 0.176.0** + **@react-three/fiber** - 3D graphics
  - *Why*: Interactive 3D elements, WebGL performance, React integration for 3D scenes
- **PDF.js 3.11.174** - PDF processing
  - *Why*: Client-side PDF parsing for resume scanner, no server dependency, cross-browser support
- **Recharts 2.12.7** - Data visualization
  - *Why*: React-native charts, responsive design, customizable, good performance

## Backend Technologies

### Runtime & Framework
- **Node.js** - JavaScript runtime
  - *Why*: JavaScript everywhere, excellent package ecosystem, non-blocking I/O, great for real-time apps
- **Express.js 5.1.0** - Web application framework
  - *Why*: Minimal and flexible, extensive middleware ecosystem, proven in production
- **TypeScript** - Backend type safety
  - *Why*: Shared types between frontend/backend, better maintainability, reduced runtime errors

### Database & Authentication
- **Supabase 2.56.1** - Backend-as-a-Service
  - *Why*: PostgreSQL database, built-in auth, real-time subscriptions, row-level security, rapid development
- **Clerk 5.46.0** - Authentication service
  - *Why*: Complete auth solution, social logins, user management, security best practices, easy integration

### Security & Validation
- **bcryptjs 3.0.2** - Password hashing
  - *Why*: Secure password storage, salt generation, proven security track record
- **CORS 2.8.5** - Cross-origin resource sharing
  - *Why*: Secure API access, configurable origins, essential for SPA architecture

## Development Tools

### Build & Bundling
- **SWC** - Fast TypeScript/JavaScript compiler
  - *Why*: Faster than Babel, Rust-based performance, excellent TypeScript support
- **Vite** - Development server and bundler
  - *Why*: Fast development experience, optimized production builds, plugin ecosystem

### Testing
- **Vitest 3.2.4** - Unit testing framework
  - *Why*: Vite-native testing, fast execution, Jest-compatible API, excellent TypeScript support
- **TestSprite** - End-to-end testing
  - *Why*: Automated testing, real browser testing, comprehensive test coverage

### Code Quality
- **Prettier 3.6.2** - Code formatting
  - *Why*: Consistent code style, automatic formatting, team collaboration
- **ESLint** (via TypeScript) - Code linting
  - *Why*: Code quality enforcement, bug prevention, consistent coding standards

## Deployment & Infrastructure

### Hosting
- **Netlify** - Static site hosting and serverless functions
  - *Why*: Easy deployment, CDN, serverless functions, excellent developer experience
- **Serverless HTTP 3.2.0** - Express to serverless adapter
  - *Why*: Deploy Express apps to serverless platforms, cost-effective scaling

### Package Management
- **PNPM 10.14.0** - Fast, disk space efficient package manager
  - *Why*: Faster installs, shared dependencies, strict dependency resolution, monorepo support

## AI & Machine Learning

### AI Integration
- **OpenAI API** - Large language models
  - *Why*: Advanced natural language processing, interview question generation, response evaluation
- **Custom AI Chat Implementation** - Wrapper for AI services
  - *Why*: Abstraction layer, error handling, rate limiting, cost optimization

## Architecture Decisions

### Monorepo Structure
- **Single Repository** - Frontend, backend, and shared code
  - *Why*: Shared types, easier refactoring, simplified deployment, better collaboration

### Full-Stack TypeScript
- **End-to-end Type Safety** - Shared types across client and server
  - *Why*: Reduced bugs, better developer experience, refactoring safety, API contract enforcement

### Component-Driven Development
- **Modular Components** - Reusable UI components with shadcn/ui
  - *Why*: Consistency, maintainability, faster development, design system approach

### Real-time Features
- **Supabase Real-time** - Live updates for messaging and notifications
  - *Why*: Better user experience, instant feedback, collaborative features

## Performance Optimizations

### Frontend
- **Code Splitting** - Dynamic imports for route-based splitting
- **Tree Shaking** - Remove unused code with Vite
- **Image Optimization** - SVG icons, optimized assets
- **Caching** - TanStack Query for intelligent caching

### Backend
- **Database Indexing** - Optimized queries with Supabase
- **Connection Pooling** - Efficient database connections
- **Serverless Architecture** - Auto-scaling with Netlify Functions

## Security Considerations

### Authentication
- **JWT Tokens** - Secure session management with Clerk
- **Role-based Access Control** - Different permissions for Students, Recruiters, TPOs
- **Row-level Security** - Database-level security with Supabase

### Data Protection
- **Input Validation** - Zod schemas for all user inputs
- **SQL Injection Prevention** - Parameterized queries with Supabase
- **XSS Protection** - React's built-in XSS protection
- **HTTPS Enforcement** - Secure communication

## Scalability Strategy

### Horizontal Scaling
- **Serverless Functions** - Auto-scaling backend
- **CDN Distribution** - Global content delivery
- **Database Scaling** - Supabase handles database scaling

### Performance Monitoring
- **Real-time Analytics** - User behavior tracking
- **Error Monitoring** - Production error tracking
- **Performance Metrics** - Core Web Vitals monitoring

This tech stack provides a modern, scalable, and maintainable foundation for our campus placement management system, balancing developer experience with performance and security requirements.