# Competitor Follower Search

## Overview
A single-page application for importing and analyzing competitor follower lists. Features a 3-step guided wizard (Import → Review → Export) optimized for non-technical users. Uses manual CSV/text import (no LinkedIn authentication or scraping). Design follows Mudita Studios aesthetic with Deep Space Blue background and Electric Violet accents.

## Features
- **Authentication**: Sign-in screen with hardcoded credentials (MVP)
  - Email: gtm@muditastudios.com, Password: Mudita
  - Session persisted in localStorage
  - Logout button in top-right corner
- 3-step wizard flow: Import → Review → Export
- CSV file upload with drag & drop support
- Paste text import with intelligent parsing
- Automatic deduplication of entries
- Filter imported data by name, title, or company
- **ICP (Ideal Customer Profile) Lead Scoring**
  - 6 pre-built ICP templates (FinOps, Finance Automation, Enterprise IT, DevOps, Sales, Marketing)
  - Score leads based on title, company size, industry, keywords
  - Hot/Warm/Cold tier classification
  - High-intent lead identification
- **Multiple Export Formats**
  - Generic CSV, HubSpot CSV, Apollo.io CSV, JSON
  - Export segmentation (all, hot only, warm+, high intent)
- Responsive design with desktop table and mobile card views

## Project Architecture

### Frontend (`client/src/`)
- **pages/sign-in.tsx**: Authentication page with email/password form
- **pages/home.tsx**: Main app with hero section, logout button, and wizard
- **hooks/use-auth.tsx**: AuthProvider and useAuth hook for session management
- **components/FollowerWizard.tsx**: Main 3-step wizard component
  - Step 1: Import (CSV upload, paste text, sample CSV, help modal)
  - Step 2: Review (data table, filtering, ICP scoring)
  - Step 3: Export (multiple formats, segmentation)
- **App.tsx**: Root component with auth routing and route protection
- Uses shadcn/ui components for consistent UI
- TanStack Query for data fetching

### Backend (`server/`)
- **routes.ts**: API endpoints
  - `POST /api/parse`: Parse CSV or pasted text, return extracted followers
  - `GET /api/icp-templates`: Get pre-built ICP templates
  - `POST /api/score-leads`: Score leads with selected ICP criteria
- **parseFollowers.ts**: Parsing engine
  - Supports 50+ header variants for robust CSV parsing
  - Extracts person name, title, company name, URLs, location, industry from various formats
  - Deduplication using profile_url, company_url+name, or composite key
- **icp-scorer.ts**: ICP scoring algorithm
  - Calculates lead score based on title, company size, industry, location, keywords
  - Classifies leads into Hot (80+), Warm (60-79), Cold (0-59) tiers

### Shared (`shared/`)
- **schema.ts**: TypeScript types and Zod schemas
  - ImportedFollower, ParseResponse, ICPCriteria types
- **icp-templates.ts**: Pre-built ICP template configurations

## Tech Stack
- React + TypeScript
- Vite for build tooling
- Express.js backend
- TanStack Query for data fetching
- shadcn/ui component library
- Tailwind CSS for styling
- Zod for validation

## Design Guidelines
- Mudita Studios design system
- Deep Space Blue background (230 35% 7%)
- Electric Violet primary (265 85% 65%)
- Outfit font for headings, DM Sans for body
- Responsive: mobile first, md: for desktop

## Recent Changes
- January 2026: LinkedIn OAuth Integration
  - Added LinkedIn sign-in option above wizard steps
  - OAuth 2.0 flow with PKCE state protection
  - Shows connected user profile when authenticated
  - Secure cookie-session management
- January 2026: Authentication
  - Added sign-in page with hardcoded credentials (MVP)
  - Session stored in localStorage
  - Route protection for unauthenticated users
  - Logout button in home page header
- January 2026: ICP Lead Scoring & Enhanced Export
  - Added 6 pre-built ICP templates for lead scoring
  - Implemented scoring algorithm (title, company, industry, keywords)
  - Added Hot/Warm/Cold tier classification with visual indicators
  - Added export segmentation (filter by lead tier)
  - Added HubSpot, Apollo.io, and JSON export formats
  - Extended data model with icpScore, icpTier, isHighIntent fields
- January 2026: 3-step wizard UI refactor
  - Created FollowerWizard component with guided flow
  - Added drag & drop CSV upload
  - Added sample CSV template download
  - Added "How do I export?" help modal
  - Simplified home page layout
- January 2026: Improved parsing engine
  - Expanded header mappings (50+ variants)
  - Added intelligent text pattern matching
  - Enhanced deduplication with multiple key strategies

## Running the App
The app runs on port 5000 with `npm run dev`. The frontend and backend are served together via Vite's middleware integration.
