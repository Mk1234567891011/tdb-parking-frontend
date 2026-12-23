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
- **P2 – Shareable Filters**:
  - Synchronized selected parking ground and date with URL search parameters (`?ground=<id>&date=<YYYY-MM-DD>`) via `useSearchParams`, supporting shareable links, page refresh persistence, and browser Back/Forward navigation.
  - Added URL parameter validation with sensible defaults (`replace: true` normalization) and `AbortController` + monotonic request ID protection in `ParkingBookingFlow` and `getParkingWindows` (`AbortSignal` support) to prevent stale API responses from overwriting the latest selection.
- **P3 – Safe Submit & Idempotency**:
  - Added `idempotencyKey` support and `idempotencyRecords` persistence in the in-memory mock API (`createBooking`), plus `failAfterBookingCommit` test configuration and `getBookings()` helper so retries return the original booking and deduct capacity only once.
  - Added synchronous double-submit guards (`submitLockRef` / `isSubmittingRef`), disabled submit state while in-flight, per-attempt `idempotencyKey` reuse across retries with preserved form inputs, and fresh keys for new bookings in `BookingForm` and `ParkingBookingFlow`.
- **P4 – My Bookings & Cancellation**:
  - Added `/bookings` route (`MyBookingsPage`), `My Bookings` navigation link in `Header`, `MyBookingsView`, and `BookingCard` for searching pilgrim reservations by phone number.
  - Added `getBookingsByPhone` (`BookingDetails`) and started-window guard (`WINDOW_ALREADY_STARTED`) in `cancelBooking` to release window capacity only for eligible bookings.
  - Implemented optimistic cancellation with automatic state rollback and clear error reporting on failure, plus disabled cancel state with explanation for already-started windows.
  - Enforced `Asia/Kolkata` (IST) timezone formatting across all dates and times in `src/utils/formatters.ts`.
- **P5 – Accessibility & Malayalam**:
  - Added centralized English/Malayalam translation dictionaries (`src/i18n/translations.ts`) and `I18nProvider` (`src/i18n/I18nContext.tsx`) with `localStorage` persistence (`tdb-parking-lang`) and automatic `document.documentElement.lang` synchronization.
  - Added accessible `English` / `മലയാളം` switcher in `Header`, `Noto Sans Malayalam` font support in `index.html` & `src/index.css`, and locale-aware (`en-IN` / `ml-IN`) IST date/time formatting in `src/utils/formatters.ts`.
  - Added `Skip to main content` link in `MainLayout`, global WCAG 2.2 AA `:focus-visible` indicators, polite `role="status"` live-region announcements for booking confirmation and cancellation, and automatic focus movement to the confirmation heading (`BookingConfirmation`) and Step 1 heading (`Book Another Slot`).
- **UI/UX Transformation (Phases A–D + Devasthanam Visual Identity)**:
  - Established Kerala Devasthanam visual identity (`#6E1D2A` sacred kumkum maroon, `#1B6B4B` Kerala forest green, `#FDF9F0` sandalwood ivory, `#F3EAD8` warm sandalwood tint, `#C9922C` temple brass gold) with `Plus Jakarta Sans` + `Noto Sans Malayalam` typography, warm radial ambient background & subtle temple backdrop (`MainLayout`), `animate-fade-in-up`/`animate-scale-in`/`animate-ken-burns` hero motion, and `prefers-reduced-motion` support.
  - Generated and integrated local Kerala temple & parking-ground imagery (`public/images/devaswom-hero.jpg`, `ground-nilakkal.jpg`, `ground-pampa.jpg`, `ground-erumely.jpg`) with responsive `16:9` framing, lazy loading, and `onError` fallbacks.
  - Upgraded `Header`, `Footer`, `MainLayout`, and `LoadingState` (layout-matched skeletons for grounds, windows, and bookings).
  - Added a Kerala temple hero banner with trust-strip indicators on `HomePage`, `BookingStepper` progress navigation, vehicle-category quick-filter chips & ground photos on `GroundSelector`, mobile horizontal snap-scroll on `DateSelector`, and an `Available Only` slot filter, availability summary bar, time-of-day badges, and visual capacity progress bars on `WindowList`.
  - Added touch-friendly `−` / `+` space steppers, fee summary bar, and desktop sticky `Reservation Summary` sidebar alongside `BookingForm`, plus a printable perforated digital QR pass (`BookingConfirmation` with deterministic SVG QR matrix, `Copy Reference`, and `Print / Save Pass`).
  - Added 100% frontend-only simulated payment checkout (`MockPaymentModal` supporting Demo UPI / Card / Netbanking and simulated failure recovery without credentials or backend) wired into `BookingForm` and `BookingConfirmation`.
  - Added status filter pills (`All`, `Confirmed`, `Cancelled`), empty-state guidance, and an accessible `ConfirmDialog` (`role="dialog"`, `aria-modal`, `Escape` handling) before cancellation in `MyBookingsView`.
- **Tests**: Added Vitest + React Testing Library suites in `App.test.tsx`, `mockApi.test.ts`, `ParkingBookingFlow.test.tsx`, `ShareableFilters.test.tsx`, `SafeSubmit.test.tsx`, `MyBookingsView.test.tsx`, `formatters.test.ts`, and `I18nAccessibility.test.tsx` (including full mouse-free keyboard-only booking walkthrough).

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
