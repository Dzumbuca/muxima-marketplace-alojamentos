# Airbnb-like Marketplace Design Specification

> **Status:** Draft for review  
> **Date:** 2026-12-16  
> **Author:** AI Assistant (based on user requirements)

---

## 1. Intent & Why

Build a complete vacation rental marketplace (Airbnb clone) where:
- **Hosts** can list properties, manage availability, accept/decline bookings
- **Guests** can search, book, pay, review stays
- **Platform** takes a commission on each booking

**Why now:** User wants a production-ready MVP to launch a local marketplace for accommodations in Portuguese-speaking markets.

---

## 2. Goals (Must Have)

| ID | Goal | Success Metric |
|----|------|----------------|
| G1 | Guest search & booking flow | Guest can find, book, pay for a stay in < 5 min |
| G2 | Host property management | Host can CRUD listings, manage calendar, see bookings |
| G3 | Secure payments | Stripe integration, platform commission, host payouts |
| G4 | Reviews system | Bidirectional reviews after completed stays |
| G5 | Auth & profiles | Email/password + OAuth (Google), role-based access |
| G6 | Responsive PT-BR UI | Works on mobile/desktop, Portuguese interface |

---

## 3. Non-Goals (Explicitly Out of Scope)

- Native mobile apps (iOS/Android) — PWA only
- Real-time chat/messaging — email notifications only for MVP
- Multi-currency — BRL only for now
- Advanced pricing (dynamic, seasonal) — fixed nightly rate only
- Instant Book without host approval — all bookings require host confirmation
- Admin dashboard — basic admin via database for MVP
- Loyalty program, wishlists, experiences, flights

---

## 4. Anti-Goals (What Would Make This a Failure)

- ❌ Double bookings possible (calendar race conditions)
- ❌ Payment failures leave booking in limbo
- ❌ Host/guest data leakage between accounts
- ❌ SEO-unfriendly (no SSR for listings)
- ❌ >3s page loads on 3G
- ❌ No way to cancel/refund bookings

---

## 5. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Next.js 14 (App Router)                │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React 18 + TypeScript + Tailwind CSS)           │
│  - Server Components for SEO-critical pages                │
│  - Client Components for interactivity (maps, calendars)   │
│  - Server Actions for mutations (bookings, auth)           │
├─────────────────────────────────────────────────────────────┤
│  Backend (Next.js API Routes + Server Actions)             │
│  - Auth: NextAuth.js (credentials + Google OAuth)          │
│  - Database: PostgreSQL via Prisma ORM                     │
│  - Payments: Stripe (Connect for host payouts)             │
│  - File storage: AWS S3 / Cloudflare R2 (images)           │
│  - Email: Resend / SendGrid                                 │
├─────────────────────────────────────────────────────────────┤
│  Infrastructure                                             │
│  - Deploy: Vercel                                           │
│  - Database: Neon / Supabase / Railway (PostgreSQL)        │
│  - CDN: Vercel Edge Network                                 │
└─────────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **Monorepo-ready**: Single Next.js app, can split to Nx/Turborepo later
- **Server-first**: Maximize Server Components, minimize client JS
- **Type-safe end-to-end**: Prisma → tRPC/Server Actions → React
- **Stripe Connect**: Standard accounts for hosts (platform handles KYC)

---

## 6. Data Model (Prisma Schema Overview)

```prisma
enum UserRole { GUEST HOST ADMIN }
enum BookingStatus { PENDING CONFIRMED CANCELLED COMPLETED DISPUTED }
enum ListingStatus { DRAFT PUBLISHED ARCHIVED }

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String?
  name          String
  avatarUrl     String?
  role          UserRole  @default(GUEST)
  phone         String?
  verifiedAt    DateTime?
  stripeAccountId String? // For hosts (Stripe Connect)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  listings      Listing[]
  bookings      Booking[] @relation("GuestBookings")
  hostedBookings Booking[] @relation("HostBookings")
  reviews       Review[]
  messages      Message[]
}

model Listing {
  id          String        @id @default(cuid())
  title       String
  description String        @db.Text
  propertyType PropertyType // APARTMENT, HOUSE, VILLA, etc.
  roomType    RoomType      // ENTIRE, PRIVATE_ROOM, SHARED_ROOM
  
  // Location
  address     String
  city        String
  state       String
  country     String        @default("Brasil")
  postalCode  String?
  latitude    Float
  longitude   Float
  
  // Capacity & pricing
  maxGuests   Int
  bedrooms    Int
  beds        Int
  bathrooms   Float
  basePrice   Int           // In cents (BRL)
  cleaningFee Int?          // In cents
  serviceFee  Int?          // In cents (platform)
  
  // Amenities (JSON array of IDs)
  amenities   String[]      @default([])
  
  // Photos
  photos      ListingPhoto[]
  coverPhotoId String?
  
  // Availability
  minNights   Int           @default(1)
  maxNights   Int?          @default(30)
  advanceNotice Int         @default(1) // Days
  
  status      ListingStatus @default(DRAFT)
  hostId      String
  host        User          @relation(fields: [hostId], references: [id])
  
  bookings    Booking[]
  reviews     Review[]
  availability Availability[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  
  @@index([city, status])
  @@index([latitude, longitude])
}

model ListingPhoto {
  id        String   @id @default(cuid())
  url       String
  caption   String?
  order     Int      @default(0)
  listingId String
  listing   Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
}

model Availability {
  id        String   @id @default(cuid())
  date      DateTime @db.Date
  available Boolean  @default(true)
  priceOverride Int? // In cents, optional
  listingId String
  listing   Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
  
  @@unique([listingId, date])
}

model Booking {
  id            String        @id @default(cuid())
  checkIn       DateTime      @db.Date
  checkOut      DateTime      @db.Date
  nights        Int
  guests        Int
  
  // Pricing breakdown (all in cents)
  basePrice     Int
  cleaningFee   Int
  serviceFee    Int
  totalPrice    Int
  platformFee   Int           // Platform commission
  hostPayout    Int           // What host receives
  
  status        BookingStatus @default(PENDING)
  confirmedAt   DateTime?
  cancelledAt   DateTime?
  cancellationReason String?
  
  guestId       String
  guest         User          @relation("GuestBookings", fields: [guestId], references: [id])
  
  listingId     String
  listing       Listing       @relation(fields: [listingId], references: [id])
  
  hostId        String
  host          User          @relation("HostBookings", fields: [hostId], references: [id])
  
  paymentIntentId String?     // Stripe PaymentIntent
  stripeTransferId String?    // Stripe Transfer for host payout
  
  reviewId      String?       @unique
  review        Review?       @relation(fields: [reviewId], references: [id])
  
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  @@index([guestId, status])
  @@index([hostId, status])
  @@index([listingId, checkIn, checkOut])
}

model Review {
  id          String   @id @default(cuid())
  rating      Int      // 1-5
  comment     String   @db.Text
  isPublic    Boolean  @default(true)
  
  bookingId   String   @unique
  booking     Booking  @relation(fields: [bookingId], references: [id])
  
  authorId    String
  author      User     @relation(fields: [authorId], references: [id])
  
  // For host reviews of guests
  revieweeId  String?
  reviewee    User?    @relation(fields: [revieweeId], references: [id])
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## 7. Key User Flows

### 7.1 Guest Booking Flow
```
Search → Listing Details → Select Dates/Guests → Price Breakdown → 
Login/Signup → Payment (Stripe) → Booking Confirmed (PENDING) → 
Host Confirmation → Booking CONFIRMED → Stay → Review
```

### 7.2 Host Listing Flow
```
Host Dashboard → Create Listing → Fill Details → Upload Photos → 
Set Pricing/Availability → Publish → Manage Bookings (Confirm/Decline) → 
Receive Payouts (after stay)
```

### 7.3 Payment Flow (Stripe Connect)
```
Guest pays → Stripe holds funds → Platform fee deducted → 
Host payout scheduled (after check-in + 24h) → 
Stripe transfers to host's connected account
```

---

## 8. UI/UX Requirements

| Page | Type | Key Components |
|------|------|----------------|
| `/` | Server | Hero search, featured listings, categories |
| `/search` | Server + Client | Map + list view, filters sidebar, URL-synced state |
| `/listing/[id]` | Server | Gallery, details, calendar, price calc, book button |
| `/host/dashboard` | Client | Listings table, earnings, calendar, payouts |
| `/host/listings/new` | Client | Multi-step form, photo upload, map picker |
| `/host/listings/[id]/edit` | Client | Same as new, pre-filled |
| `/account/bookings` | Server | Upcoming/past tabs, cancel action |
| `/account/profile` | Client | Avatar, name, phone, password, connected accounts |
| `/login`, `/signup` | Client | Email/password + Google OAuth |

**Design system:** Tailwind CSS + Headless UI / Radix UI primitives  
**Language:** PT-BR (pt-BR locale, BRL currency formatting)  
**Accessibility:** WCAG 2.1 AA, semantic HTML, focus management

---

## 9. Security & Compliance

- **Auth**: HttpOnly cookies, CSRF protection, rate limiting on auth endpoints
- **Payments**: Never store card data; Stripe Elements only
- **Data**: LGPD compliance (Brazil) — data export, deletion, consent
- **Images**: Signed URLs, content-type validation, size limits (10MB, WebP)
- **API**: Zod validation on all Server Actions/API routes

---

## 10. Constraints & Decisions Made

| Area | Decision | Rationale |
|------|----------|-----------|
| Framework | Next.js 14 App Router | SSR/ISR for SEO, Server Actions for mutations |
| Database | PostgreSQL + Prisma | Relational data, type safety, migrations |
| Auth | NextAuth.js v5 | Battle-tested, supports credentials + OAuth |
| Payments | Stripe Connect | Handles KYC, payouts, compliance |
| Images | Cloudflare R2 + Workers | Cheap storage, automatic WebP conversion |
| Email | Resend | Developer-friendly, good deliverability |
| Maps | Mapbox GL JS | Better pricing than Google Maps for this scale |
| Calendar | react-day-picker | Lightweight, accessible, customizable |
| Forms | React Hook Form + Zod | Type-safe validation |
| State | Server state (TanStack Query) + React Context | Minimal client state |
| Deploy | Vercel | Native Next.js support, edge functions |

---

## 11. Open Questions (For Human Review)

1. **Stripe Connect account type**: Standard (host manages own Stripe dashboard) vs Express (simpler, less control)?
2. **Image upload**: Direct to R2 from browser (presigned URLs) vs via Next.js API?
3. **Search**: PostgreSQL full-text + PostGIS for geo, or add Meilisearch/Algolia later?
4. **Cancellation policies**: Flexible / Moderate / Strict — which to support in MVP?
5. **Host onboarding**: Require ID verification (Stripe Identity) before first payout?
6. **Minimum stay per listing**: Configurable per listing or global setting?

---

## 12. Review Focus (Most Likely to Bite)

| Input/Condition | Expected Behavior | Test Owner |
|-----------------|-------------------|------------|
| Concurrent booking requests for same dates | Only one succeeds; other gets clear conflict error | Booking task |
| Stripe webhook arrives before booking created | Idempotent handling, no duplicate bookings | Payments task |
| Host deletes listing with future bookings | Soft archive; bookings preserved, guests notified | Listing task |
| Guest cancels 24h before check-in | Full refund per policy; host payout cancelled | Cancellation task |
| Image upload >10MB or non-image | Rejected with clear message before upload completes | Upload task |
| Search with 10k+ listings | <500ms response, paginated, cached | Search task |
| LGPD data deletion request | All user data purged (except legal hold) in <30 days | Privacy task |
| Mobile Safari date picker | Works with react-day-picker fallback | Calendar task |