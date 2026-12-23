# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **PR Requirement:** Every Pull Request must update the `## [Unreleased]` section below with a clear summary of its changes under the appropriate category (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`).

## [Unreleased]

### Added
- **Architecture & Tooling (`[TDB-103]`)**: Configured React Router, Tailwind CSS v4 (`@tailwindcss/vite`), Vitest + React Testing Library (`jsdom`), strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `@/*` path alias), and strict ESLint (`tseslint.configs.strict`).
- **Layout & UI Primitives**: Added `MainLayout`, `Header`, `Footer`, `PageHeader`, `StatusBadge`, `LoadingState`, and `ErrorBanner` components, plus `HomePage` and `NotFoundPage` routes.
- **Typed In-Memory Mock API (`src/services/mockApi/`)**:
  - Seeded 4 Travancore Devaswom Board parking grounds (`nilakkal-p1`, `nilakkal-p2`, `pampa-hilltop`, `erumely-ground`) with 7-day parking windows including full and already-started windows.
  - Implemented `getParkingGrounds`, `getParkingWindows`, `createBooking`, `getBookingById`, and `cancelBooking` with simulated latency (200–1500 ms), configurable failure rate (default 20%), typed `ParkingApiError` errors, deterministic test hooks (`configureMockApi`, `resetMockApi`), and per-window concurrency locking to prevent overselling.
- **P1 – Window List & Booking Form (`src/features/booking/`)**:
  - Implemented `ParkingBookingFlow`, `GroundSelector`, `DateSelector`, `WindowList`, `BookingForm`, and `BookingConfirmation`.
  - Enforced selection only for valid `available` windows (disabling `full`, `started`, and `closed` windows), multi-space booking with one unique vehicle registration number per space, client-side input/capacity validation, loading/empty/error/retry states, immediate capacity updates, and booking confirmation receipts.
- **Tests**: Added Vitest + React Testing Library suites in `App.test.tsx`, `mockApi.test.ts`, and `ParkingBookingFlow.test.tsx`.

### Changed
- Replaced starter Vite template (`src/App.tsx`, `src/App.css`, `src/index.css`) with the TDB Pilgrim Parking Portal shell and Tailwind CSS theme tokens.
- Updated `index.html` title to `TDB Pilgrim Parking Portal | Travancore Devaswom Board`.

### Fixed
- 

### Removed
- Removed unused starter `src/App.tsx` and `src/App.css` files.

## [0.0.0] - 2026-12-23

### Added
- Initial project setup with React, TypeScript, Vite, and ESLint.
