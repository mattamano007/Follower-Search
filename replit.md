# Competitor Follower Scraper

## Overview
A single-page application for extracting and analyzing competitor follower lists from LinkedIn Sales Navigator. Features a dark, minimal design inspired by modern SaaS applications. Currently uses mock data for demonstration purposes with the ability to connect to real LinkedIn Sales Navigator API.

## Features
- Search competitor followers by company name
- Filter followers by job title, location, industry, and connection degree
- Export filtered results to CSV
- Mock LinkedIn Sales Navigator connection flow
- Responsive design with desktop table and mobile card views

## Project Architecture

### Frontend (`client/src/`)
- **pages/home.tsx**: Main application page with search, filters, and results display
- **App.tsx**: Root component with routing setup
- Uses shadcn/ui components for consistent UI
- TanStack Query for data fetching
- Responsive design: Table view for desktop (md:+), Card view for mobile

### Backend (`server/`)
- **routes.ts**: API endpoints
  - `POST /api/connect`: Mock LinkedIn connection
  - `POST /api/search`: Search followers (returns 50 mock followers)
  - `POST /api/disconnect`: Disconnect from LinkedIn

### Shared (`shared/`)
- **schema.ts**: TypeScript types and Zod schemas
  - Follower, FollowerFilters, SearchRequest, ConnectionCredentials types

## Tech Stack
- React + TypeScript
- Vite for build tooling
- Express.js backend
- TanStack Query for data fetching
- shadcn/ui component library
- Tailwind CSS for styling
- Zod for validation

## Design Guidelines
- Uses Inter font family for sans-serif
- JetBrains Mono for monospace
- Blue primary color scheme (217 91% 60%)
- Consistent spacing using Tailwind primitives
- Cards with subtle borders and shadows
- Responsive breakpoints: mobile first, md: for desktop

## Recent Changes
- January 2026: Initial implementation of Sales Navigator Follower Tool
  - Created schema with Follower and filter types
  - Built responsive UI with desktop table and mobile cards
  - Implemented mock backend API
  - Added CSV export functionality
  - Comprehensive data-testid coverage for testing

## Running the App
The app runs on port 5000 with `npm run dev`. The frontend and backend are served together via Vite's middleware integration.
