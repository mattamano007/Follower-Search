# Competitor Follower Search

## Overview
A single-page application for downloading competitor follower lists from LinkedIn Sales Navigator. Features a streamlined single-screen workflow optimized for non-technical users. Uses manual CSV/text import (no LinkedIn authentication or scraping). Design follows Mudita Studios aesthetic with Deep Space Blue background and Electric Violet accents.

## Features
- **Authentication**: Sign-in screen with hardcoded credentials (MVP)
  - Email: gtm@muditastudios.com, Password: Mudita
  - Session persisted in localStorage
  - Logout button in top-right corner
- **LinkedIn OAuth** (optional): Connect your LinkedIn account
- Single-screen workflow: Import → Preview → Download
- CSV file upload with drag & drop support
- Paste text import with intelligent parsing
- Automatic deduplication of entries
- Filter imported data by name, title, or company
- Simple CSV export with selected followers
- Responsive design with desktop table and mobile card views

## Project Architecture

### Frontend (`client/src/`)
- **pages/sign-in.tsx**: Authentication page with email/password form
- **pages/home.tsx**: Main app with hero section, logout button, and wizard
- **hooks/use-auth.tsx**: AuthProvider and useAuth hook for session management
- **components/FollowerWizard.tsx**: Main single-screen component
  - Import section: CSV upload, paste text, sample CSV, help modal
  - Results section: data table, filtering, selection, CSV download
- **App.tsx**: Root component with auth routing and route protection
- Uses shadcn/ui components for consistent UI
- TanStack Query for data fetching

### Backend (`server/`)
- **routes.ts**: API endpoints
  - `POST /api/parse`: Parse CSV or pasted text, return extracted followers
- **parseFollowers.ts**: Parsing engine
  - Supports 50+ header variants for robust CSV parsing
  - Extracts person name, title, company name, URLs, location, industry from various formats
  - Deduplication using profile_url, company_url+name, or composite key

### Shared (`shared/`)
- **schema.ts**: TypeScript types and Zod schemas
  - ImportedFollower, ParseResponse types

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
- January 2026: Simplified to Single Screen
  - Removed 3-step wizard, now single import/preview/download screen
  - Removed ICP scoring for simpler workflow
  - Simplified export to basic CSV only
  - Cleaner, faster user experience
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

## Running the App
The app runs on port 5000 with `npm run dev`. The frontend and backend are served together via Vite's middleware integration.
