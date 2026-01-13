# Competitor Follower Search

## Overview
A single-page application for importing and analyzing competitor follower lists. Features a 3-step guided wizard (Import → Review → Export) optimized for non-technical users. Uses manual CSV/text import (no LinkedIn authentication or scraping). Design follows Mudita Studios aesthetic with Deep Space Blue background and Electric Violet accents.

## Features
- 3-step wizard flow: Import → Review → Export
- CSV file upload with drag & drop support
- Paste text import with intelligent parsing
- Automatic deduplication of entries
- Filter imported data by name, title, or company
- Export to CSV or JSON formats
- Responsive design with desktop table and mobile card views

## Project Architecture

### Frontend (`client/src/`)
- **pages/home.tsx**: Simplified home page with hero section and wizard container
- **components/FollowerWizard.tsx**: Main 3-step wizard component
  - Step 1: Import (CSV upload, paste text, sample CSV, help modal)
  - Step 2: Review (data table, filtering)
  - Step 3: Export (CSV/JSON download)
- **App.tsx**: Root component with routing setup
- Uses shadcn/ui components for consistent UI
- TanStack Query for data fetching

### Backend (`server/`)
- **routes.ts**: API endpoints
  - `POST /api/parse`: Parse CSV or pasted text, return extracted followers
- **parseFollowers.ts**: Parsing engine
  - Supports 50+ header variants for robust CSV parsing
  - Extracts person name, title, company name, URLs from various formats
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
- January 2026: 3-step wizard UI refactor
  - Created FollowerWizard component with guided flow
  - Added drag & drop CSV upload
  - Added sample CSV template download
  - Added "How do I export?" help modal
  - Removed search/filter clutter, mock mode badge
  - Simplified home page layout
- January 2026: Improved parsing engine
  - Expanded header mappings (50+ variants)
  - Added intelligent text pattern matching
  - Enhanced deduplication with multiple key strategies

## Running the App
The app runs on port 5000 with `npm run dev`. The frontend and backend are served together via Vite's middleware integration.
