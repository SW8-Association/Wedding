# Wedding (ធៀបការ Digital) — Full Research, Architecture & Implementation Plan

## Goal Description

Build **Wedding (`ធៀបការ Digital`)**, a production-grade, customizable Cambodian digital wedding invitation platform and wedding-day management system. It combines:

1. **Immersive Traditional Khmer Invitation Experience (`Experience` Mode)** — Bilingual (**Khmer `km` + English `en`**) mobile-first digital invitations featuring authentic **Khmer Kbach (`ក្បាច់ខ្មែរ`)** vector ornamentation, 3D opening palace doors / wax-seal envelope entrances, ambient Romduol & golden dust animations, traditional Khmer ceremony schedules (`កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍`), automatic **Khmer Lunar Calendar (`ចន្ទគតិ / ព.ស.`)** dates, personalized guest envelopes, background Pinpeat / Pleng Kar audio, **Bakong / ABA KHQR** digital gifting (`ចំណងដៃ`), live wishes, and dynamic per-guest **Telegram / Facebook OpenGraph** preview cards.
2. **Real-Time Visual Customizer & Wedding Operations Suite (`Operate` Mode)** — A split-screen live customizer (themes, colors, Khmer typography, entrance styles, section ordering, bilingual content) paired with a complete Cambodian wedding management backend: **Guest CRM with Khmer Honorifics**, **Bulk Excel Import/Export**, **Personalized Link & Telegram Share Generator**, **RSVP Analytics**, **Banquet Table Seating Planner**, **Reception Mobile QR Check-In**, **Chong Dai (`ចំណងដៃ`) USD/KHR Gift Ledger**, and a **Live Banquet Hall LED Wishes Wall**.

---

## Market Research & Competitor Benchmark Synthesis

Live inspection of 7 leading Cambodian digital invitation platforms (`SereyMongkul Digital`, `K-Invitation`, `E-Theap`, `SAAMBOT`, `Smart Invite`, `WedGo`, `iInvited`) and open-source reference (`puthsitha/khmer-e-invitation`) surfaced the exact patterns Cambodian couples and guests expect—and the clear gaps our architecture will win on:

| Capability | Market Benchmark (`SereyMongkul`, `K-Invitation`, `E-Theap`, `SAAMBOT`, `WedGo`, `khmer-e-invitation`) | **Wedding (`ធៀបការ Digital`) Advantage** |
| :--- | :--- | :--- |
| **Stack & Social Sharing** | 4/7 run on Next.js (`_next`) because Telegram/Messenger link previews dominate Cambodia. Most use static OG images. | **Next.js App Router + Dynamic Per-Guest OG Cards (`next/og`)** rendering each guest's Khmer honorific & name directly inside the Telegram preview card. |
| **Visual Ornamentation** | Mostly heavy raster `.webp`/`.png` borders (`panel.webp`, `corner.webp`, `frame.webp`) locked to fixed colors. | **Parametric Vector Khmer Kbach SVG Engine** tinted dynamically via CSS custom properties (`currentColor` + gold foil gradients)—crisp at Retina DPI, tiny payload on 4G, infinitely recolorable. |
| **Entrance & Motion** | 3D opening palace doors (`ទ្វារបើក 3D`), butterflies, wax-seal envelopes (`SereyMongkul`, `K-Invitation`). | **3 Selectable Hardware-Accelerated Entrance Gates** (3D Royal Palace Doors, Gold Wax-Seal Envelope, Blooming Lotus Arch) + throttled HTML5 Canvas petal/spark engine honoring `prefers-reduced-motion`. |
| **Typography** | Proven pairings: `Moul`, `Moulpali`, `Taprom`, `Suwannaphum`, `Noto Serif Khmer`, `Kantumruy Pro` + `Cormorant Garamond` / `Playfair Display`. | Self-hosted/optimized `next/font/google` curated Khmer+Latin pairings with explicit Khmer line-height/subscript clearance (`leading-[1.8]`) so Khmer stacked consonants (`ជើងអក្សរ`) never clip. |
| **Khmer Calendar & Wording** | Manual text entry for lunar dates; couples frequently mistype `កើត/រោច`, `ឆ្នាំ`, `ស័ក`, `ព.ស.`. | **Automatic Gregorian → Khmer Lunar Date (`ចន្ទគតិ`)** via `@thyrith/momentkh` + pre-written respectful Khmer invitation wording & multi-day traditional ceremony presets. |
| **Digital Gifting (KHQR)** | Static uploaded bank QR image only. | **Dual-Mode KHQR**: Supports uploaded official ABA/ACLEDA/Wing QR images **AND** dynamic EMVCo Bakong KHQR generation (`ts-khqr`) with USD/KHR tabs + integrated **Chong Dai Gift Ledger**. |
| **Wedding-Day Management** | Basic guest list & RSVP table; almost none handle reception check-in, table seating, or gift bookkeeping. | Full operational suite: **10-seat Khmer Banquet Table Planner**, **Mobile Camera QR Check-in Scanner**, **Chong Dai (`ចំណងដៃ`) USD/KHR Reciprocity Ledger**, and **LED Hall Projector Wishes Wall**. |

---

## User Review Required

> [!IMPORTANT]
> Please confirm or adjust these 4 architectural decisions before implementation begins. If you approve as-is, I will proceed with the **(Recommended)** defaults.

1. **Product Scope / Multi-Tenancy**:
   - **Recommended:** **Multi-Wedding Ready Architecture** (`users` → many `weddings` via `/w/[slug]`). Works seamlessly for a single couple's wedding while also letting you host/manage multiple weddings for clients or family without refactoring later.
2. **Database & Infrastructure**:
   - **Recommended:** **PostgreSQL 16 + Drizzle ORM** (zero-config local `docker-compose.yml` since Docker is installed on your machine; deploys cleanly to Neon or Supabase Postgres).
   - *Alternative:* Local SQLite (`libsql` / `better-sqlite3`) if you want zero Docker dependency during development.
3. **Media Storage (Pre-Wedding Photos, Background Audio, Static KHQR Images)**:
   - **Recommended:** **Pluggable `StorageProvider` abstraction** — writes optimized WebP/MP3 files to local `./public/uploads` in development and switches via env vars to **Cloudflare R2 / S3** in production.
4. **Bakong KHQR Integration Depth**:
   - **Recommended:** **Uploaded Bank QR Image + Static/Dynamic EMVCo KHQR String Generation (`ts-khqr`)** + guest "Record Gift" & host Chong Dai Ledger reconciliation (works immediately with zero NBC merchant API onboarding). Live Bakong payment-status webhook polling can be slotted in later via the same service boundary if you acquire an official NBC merchant token.

---

## Open Questions

> [!NOTE]
> Optional preferences (sensible defaults are already built into the plan if you don't have a strict preference):
> - Do you want **public self-registration** enabled from day one (SaaS style) or **single-admin / invite-only** accounts for managing weddings? *(Default: Email/Password auth with Better Auth + toggleable `ALLOW_PUBLIC_SIGNUP` env flag.)*
> - Should we seed the app with a **full bilingual royal Khmer sample wedding** (complete with pre-loaded traditional schedule, sample guests, tables, wishes, and demo photos) so every theme, animation, and management screen is testable immediately on `pnpm dev`? *(Default: Yes.)*

---

## System Architecture Design

### 1. High-Level Architecture

Single unified **Next.js 16 (App Router) + TypeScript** full-stack application with clean domain boundaries—avoiding unnecessary microservice overhead while keeping guest traffic fast, cacheable, and completely decoupled from admin mutations.

```mermaid
flowchart TD
    subgraph Public["Public Guest Surface (Experience Mode)"]
        TG["Telegram / Messenger / Facebook"] -->|"Fetches Dynamic OG Card"| OG["GET /w/[slug]/opengraph-image"]
        Guest["Mobile Guest Browser"] -->|"GET /w/[slug]?g=[token]"| InvPage["SSR Invitation Page (Next.js RSC)"]
        InvPage --> Gate["3D Entrance Gate + Audio Unlock"]
        InvPage --> Sections["12 Modular Khmer Sections + Canvas FX"]
        Sections -->|"POST"| PublicAPI["Public APIs: /api/rsvp, /api/wishes, /api/track-open"]
        Hall["Banquet Hall LED Screen"] -->|"Live Poll / SSE"| LiveWall["/w/[slug]/live-wall"]
    end

    subgraph Studio["Host Management Studio (Operate Mode)"]
        Host["Couple / Wedding Planner"] --> Auth["Better Auth (Session Cookies)"]
        Auth --> Dash["/dashboard/[weddingId]"]
        Dash --> Customizer["Live Split-Screen Visual Customizer"]
        Dash --> GuestCRM["Guest CRM + Excel Import/Export"]
        Dash --> Tables["Banquet Table Planner"]
        Dash --> CheckIn["Mobile Camera QR Check-In"]
        Dash --> Ledger["Chong Dai (ចំណងដៃ) Ledger"]
    end

    subgraph Core["Application & Domain Core"]
        KhmerEngine["Khmer Domain Utilities\n(@thyrith/momentkh, ts-khqr, Khmer Numerals)"]
        ThemeEngine["CSS Token & Kbach SVG Theme Engine"]
        Storage["StorageProvider (Local Dev / Cloudflare R2)"]
        Drizzle["Drizzle ORM + Zod Validation"]
    end

    PublicAPI --> Drizzle
    Dash --> Drizzle
    InvPage --> KhmerEngine
    InvPage --> ThemeEngine
    Customizer --> ThemeEngine
    Dash --> Storage
    Drizzle --> PG[("PostgreSQL 16")]
```

### 2. Core Tech Stack (Verified & Minimal)

| Layer | Technology | Why It Fits |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript 5 | SSR for fast mobile 4G loads in Cambodia, `next/og` dynamic per-guest Telegram cards, Server Actions + Route Handlers. |
| **Styling & Motion** | Tailwind CSS v4, CSS Custom Properties, `motion` (`motion/react`), HTML5 Canvas | Zero runtime CSS-in-JS bloat; silky 60fps 3D gate animations & scroll choreography; lightweight custom particle canvas. |
| **Database & ORM** | PostgreSQL 16 + Drizzle ORM + Zod | Strict relational integrity across Guests, Tables, RSVPs, Wishes, and Chong Dai Ledger; `jsonb` for flexible theme/section configs. |
| **Authentication** | Better Auth (`drizzleAdapter`) | Self-hosted session auth stored directly in PostgreSQL; zero vendor lock-in. |
| **Internationalization** | `next-intl` (`km` default, `en`) | Full Khmer/English UI routing (`src/proxy.ts`) + structured `{ km, en }` content objects for couple data. |
| **Khmer Domain** | `@thyrith/momentkh`, `ts-khqr`, `qrcode` | Authentic Khmer Lunar Calendar (`ចន្ទគតិ / ព.ស.`), Bakong EMVCo KHQR payload generation, Check-in & Venue QR codes. |
| **Operations Utilities** | `lucide-react`, `xlsx`, `html5-qrcode`, `sharp` | Clean dashboard icons, Excel bulk guest import & gift ledger export, mobile browser QR scanning, WebP photo optimization. |

### 3. Database Entity-Relationship Design

```mermaid
erDiagram
    USERS ||--o{ WEDDINGS : owns
    WEDDINGS ||--o{ CEREMONY_EVENTS : has
    WEDDINGS ||--o{ GALLERY_ITEMS : has
    WEDDINGS ||--o{ BANQUET_TABLES : organizes
    WEDDINGS ||--o{ GUESTS : invites
    WEDDINGS ||--o{ RSVPS : collects
    WEDDINGS ||--o{ WISHES : receives
    WEDDINGS ||--o{ GIFTS_LEDGER : tracks
    BANQUET_TABLES ||--o{ GUESTS : seats
    GUESTS ||--o| RSVPS : submits
    GUESTS ||--o{ WISHES : writes
    GUESTS ||--o{ GIFTS_LEDGER : gives

    WEDDINGS {
        uuid id PK
        text owner_id FK
        text slug UK
        text status "draft|published|archived"
        text primary_locale "km|en"
        date wedding_date
        jsonb theme_config "preset, colors, fonts, gateStyle, particles, kbachPack"
        jsonb sections_config "ordered array of {id, enabled}"
        jsonb content "bilingual couple, parents, wording, story, venues, audio"
        jsonb khqr_config "usd/khr bank accounts, static QR urls, emvco params"
        timestamp created_at
        timestamp updated_at
    }

    GUESTS {
        uuid id PK
        uuid wedding_id FK
        uuid table_id FK
        text invite_token UK "short nanoid for ?g=token"
        text honorific "ឯកឧត្តម|លោកជំទាវ|លោក|លោកស្រី|អ្នកនាង|កញ្ញា|Mr.|Ms."
        text full_name
        text side "groom|bride|mutual"
        text group_tag "family|friends|colleagues|vip"
        text phone
        text telegram_handle
        int max_party_size
        timestamp opened_at
        int open_count
        timestamp checked_in_at
    }

    RSVPS {
        uuid id PK
        uuid wedding_id FK
        uuid guest_id FK
        text responder_name
        text attendance "attending|declined|maybe"
        int party_size
        text session_choice "morning|evening|both"
        text dietary_note
        text qr_pass_code UK
        timestamp submitted_at
    }

    GIFTS_LEDGER {
        uuid id PK
        uuid wedding_id FK
        uuid guest_id FK
        text giver_name
        numeric amount_usd
        bigint amount_khr
        text method "cash|aba_khqr|bakong_khqr|acleda|wing|other"
        text note
        text recorded_by
        timestamp created_at
    }
```

### 4. Personalized Telegram Share & Guest Check-In Flow

```mermaid
sequenceDiagram
    actor Host as Couple / Host
    participant Studio as Dashboard Guest CRM
    participant TG as Telegram Chat
    participant Next as Next.js SSR + OG Engine
    actor Guest as Invited Guest
    participant Usher as Reception Check-In

    Host->>Studio: Create Guest ("លោក សុខ វិបុល", VIP, Table 03)
    Studio-->>Host: Link: /w/sokha-dara?g=k8x9m2 + Pre-written Khmer Message
    Host->>TG: Share personalized link
    TG->>Next: Crawl OG metadata (/w/sokha-dara/opengraph-image?g=k8x9m2)
    Next-->>TG: Dynamic 1200x630 Gold Khmer Card addressed to "លោក សុខ វិបុល"
    Guest->>Next: Opens link on mobile
    Next->>Next: Increment guest open_count & log opened_at
    Next-->>Guest: Render 3D Palace Doors addressed to "លោក សុខ វិបុល"
    Guest->>Next: Tap "បើកធៀបការ" (unlocks Pinpeat music + opens 3D doors)
    Guest->>Next: Submit RSVP (2 guests, Evening) + Blessing Wish
    Next-->>Guest: Issue Personal Reception QR Pass + Show KHQR Gift Drawer
    Guest->>Usher: Show QR Pass at banquet entrance
    Usher->>Studio: Scan QR -> Mark Checked In, show "Table 03", log Chong Dai gift
```

---

## Visual Design System, Traditional Khmer Art & Animation Engine

### 1. Dual-Mode Surface Philosophy
- **Public Invitation (`/w/[slug]`) → `Experience` Mode:** Warm editorial ceremonial luxury inspired by hand-embossed Angkor gold leaf, Cambodian royal silk (`ហូល / ផាមួង`), and lotus parchment. Full-bleed mobile-first framing (`max-w-[480px]` centered jewel-box column on desktop framed by subtle kbach silk backdrop, full edge-to-edge on mobile). Zero generic SaaS cards or neon gradients.
- **Management Studio (`/dashboard`) → `Operate` Mode:** Calm, crisp, high-legibility operational workspace (warm alabaster surface `#FAF8F4`, deep charcoal ink `#1C1917`, muted antique gold focus accents `#9A7224`) prioritizing scanability, speed, and bilingual clarity.

### 2. Five Built-In Khmer Heritage Theme Presets (All Live-Customizable)

Every theme outputs semantic CSS custom properties (`--w-bg`, `--w-paper`, `--w-ink`, `--w-muted`, `--w-gold`, `--w-gold-light`, `--w-accent`, `--w-btn-bg`, `--w-btn-ink`, `--w-kbach`), allowing both instant one-click preset switching and fine-grained custom color overrides:

| Theme Preset | Khmer Name | Aesthetic World | Primary Palette Tokens | Default Entrance & Particle |
| :--- | :--- | :--- | :--- | :--- |
| `royal-khmer-gold` | **មាសអង្គរ** (Angkor Gold) | Classic Phnom Penh luxury gold-embossed ivory parchment | Bg `#F7F1E4`, Paper `#FFFDF8`, Ink `#3B2D1B`, Gold `#9A7224`, Shimmer `#D4AF5A` | 3D Royal Palace Doors + Golden Dust |
| `crimson-silk` | **សូត្រក្រហម** (Royal Crimson Silk) | Traditional ceremonial maroon lacquer & hammered gold | Bg `#4A121F`, Paper `#5D1728`, Ink `#FBF3E4`, Gold `#DFB656`, Accent `#8C233A` | 3D Royal Palace Doors + Gold Sparks |
| `lotus-ivory` | **ផ្កាឈូកស** (Sacred White Lotus) | Serene temple stone, warm linen, muted celadon & antique brass | Bg `#F4F2EC`, Paper `#FFFFFF`, Ink `#2A2E2A`, Gold `#A68446`, Accent `#6F826A` | Blooming Lotus Arch + Floating Lotus Petals |
| `emerald-palace` | **មរកតបុរាណ** (Heritage Emerald) | Deep Angkor forest emerald velvet & royal brass filigree | Bg `#0F2D25`, Paper `#153A30`, Ink `#F7F1E3`, Gold `#D4AE55`, Accent `#24594A` | Silk Wax-Seal Envelope + Golden Dust |
| `blush-romduol` | **រំដួលផ្កាឈូក** (Romduol Blossom) | Soft champagne rose inspired by Cambodia's national Romduol flower | Bg `#FDF4F6`, Paper `#FFFFFF`, Ink `#4A2332`, Gold `#B8864B`, Accent `#C97A92` | Blooming Lotus Arch + Romduol Petals & Butterflies |

### 3. Khmer & Latin Typography System

Loaded via `next/font/google` with `subsets: ['khmer']` and `display: 'swap'`:
- **Khmer Ceremonial Display (`--font-kh-display`)**: `Moul` (for `សិរីមង្គលមហាប្រសើរ`, couple names, section crests) or selectable `Moulpali` / `Taprom`.
- **Khmer Ceremonial Serif (`--font-kh-serif`)**: `Noto Serif Khmer` or `Suwannaphum` (authentic printed wedding card prose, parents' names, formal apology).
- **Khmer Clean UI (`--font-kh-sans`)**: `Kantumruy Pro` (schedules, countdown labels, RSVP forms, and entire management dashboard).
- **English Editorial Pairing (`--font-en-display` / `--font-en-script`)**: `Cormorant Garamond`, `Cinzel`, and `Great Vibes` (for intertwined couple monograms).
- **Khmer Rendering Guardrail**: Explicit CSS utility `.kh-prose` enforcing `line-height: 1.9` and generous top/bottom padding around `Moul` headings so Khmer superscript vowels (`ិ ី ឹ ឺ ំ`) and subscript consonants (`ជើង`) never clip inside containers or flex rows.

### 4. Parametric Vector Khmer Kbach Ornament Library (`src/components/khmer-art/`)

Rather than hotlinking or copying copyrighted third-party images, we craft a bespoke, pure-SVG Khmer ornamental library styled with `currentColor` and reusable `<linearGradient id="khmer-gold-foil">`:
- `KbachCorner.tsx` — Intricate symmetrical corner scrollwork (`ក្បាច់ភ្ញីទេស`) mirrored automatically into TL/TR/BL/BR via CSS transforms.
- `AngkorArchFrame.tsx` — Multi-tiered pointed Angkorian arch (`ស៊ុមខ្លោងទ្វារ`) framing the couple portrait with animated subtle gold sheen.
- `PhnhiTesDivider.tsx` — Centered diamond-lotus & vine horizontal rule separating every section.
- `RomduolCrest.tsx` — Stylized 6-petal Romduol blossom medallion holding the couple's intertwined initials (`ស & ត` / `S & D`) and functioning as the interactive wax seal / door latch.
- `PalaceDoorRelief.tsx` — Ornate left/right sculpted door leaf motifs with gilded border panels for the 3D entrance gate.
- `GuestPlaqueFrame.tsx` — Traditional scrolled nameplate bezel displaying `"សូមគោរពអញ្ជើញ លោក/លោកស្រី [Guest Name]"`.

### 5. Motion & Ambient Particle Engine
- **3D Royal Palace Doors (`PalaceDoorsGate.tsx`)**: Full-viewport `perspective: 1400px` wrapper; left door (`origin-left`, `rotateY(-108deg)`) and right door (`origin-right`, `rotateY(108deg)`) swing smoothly open over `1.35s` with `cubic-bezier(0.22, 1, 0.36, 1)` upon tapping the `RomduolCrest` seal. Clicking the button simultaneously triggers `audioRef.current.play()` to comply cleanly with iOS Safari / Chrome mobile autoplay policies.
- **Wax-Seal Envelope (`SilkEnvelopeGate.tsx`)**: Embossed silk envelope flap rotates open (`rotateX(-180deg)`), wax seal fades/dissolves, and the gilded card glides upward out of the pocket.
- **Blooming Lotus Curtain (`LotusArchGate.tsx`)**: Dual arched kbach curtains part outward while layered SVG lotus petals bloom and dissolve.
- **Ambient Canvas FX (`AmbientParticlesCanvas.tsx`)**: Single fixed `pointer-events-none` `<canvas>` layer supporting 4 selectable presets (`gold-dust`, `romduol-petals`, `lotus-petals`, `none`). Automatically scales particle count (`18` on mobile, `32` on desktop), pauses on `document.hidden`, and unmounts completely when `prefers-reduced-motion: reduce` is active.

---

## Modular Invitation Sections (All 12 Toggleable & Reorderable)

1. **Entrance Gate / Cover (`gate`)**: Personalized Guest Plaque, Couple Monogram, Wedding Date, "បើកធៀបការ / Open Invitation" CTA.
2. **Formal Ceremonial Hero (`hero`)**: `សិរីមង្គលមហាប្រសើរ`, Angkor Arch Couple Photo, Couple Names (`km`/`en`), Solar Date + auto-generated **Khmer Lunar Date (`ចន្ទគតិ / ព.ស.`)**.
3. **Parents & Family Honor (`parents`)**: Traditional two-column Groom's Parents & Bride's Parents (`អាណាព្យាបាលទាំងសងខាង`) with formal Khmer invitation body text and optional custom honorific prefixes.
4. **Countdown & Save the Date (`countdown`)**: Live `D : H : M : S` with localized Khmer digits (`០-៩`) + `.ics` Apple/Outlook download & Google Calendar link.
5. **Love Story Timeline (`story`)**: Alternating milestone cards (How We Met, Engagement / `ពិធីភ្ជាប់ពាក្យ`, Wedding Day) with scroll-reveal motion.
6. **Traditional Khmer Ceremony Schedule (`schedule`)**: Multi-day tabbed timeline pre-populated with authentic Khmer ceremonies (`ថ្ងៃទី១: ពិធីសូត្រមន្ត`, `ថ្ងៃទី២: ពិធីហែជំនូន, ពិធីសែនដូនតា, ពិធីកាត់សក់, ពិធីសំពះផ្ទឹម-បង្វិលពពិល-ចងដៃ, ពិធីពិសាភោជនាហារ`) with icons & attire badges.
7. **Venues & Directions (`venues`)**: Separate cards for Morning Home Ceremony & Evening Reception Hall, embedded Google Maps preview, one-tap Google Maps / Waze navigation, and scannable Venue Location QR.
8. **Pre-Wedding Gallery & Highlight Video (`gallery`)**: Responsive editorial masonry grid with fullscreen swipe lightbox + optional YouTube/Vimeo pre-wedding film embed.
9. **Interactive RSVP & Reception Pass (`rsvp`)**: Auto-populated when opened with `?g=[token]`; records Attendance, Guest Count, Morning/Evening Session, Dietary Notes, and displays an instant downloadable **Personal Check-in QR Pass**.
10. **Digital Chong Dai / Wedding Gift (`gifts`)**: Tabbed **USD (`$`) / KHR (`៛`)** Bakong/ABA/ACLEDA/Wing KHQR modal/section supporting uploaded bank QR OR live EMVCo KHQR generation (`ts-khqr`), copyable account number, and "Notify Couple of Gift" button.
11. **Live Guestbook / Wishes Wall (`wishes`)**: Real-time blessings feed with one-tap Khmer traditional blessing chips (`សូមជូនពរគូស្វាមីភរិយាថ្មី...`) and instant posting.
12. **Formal Gratitude & Apology (`closing`)**: Authentic Khmer formal closing paragraph (`សូមអភ័យទោសចំពោះការខកខានមិនបានជូនលិខិតអញ្ជើញនេះដោយផ្ទាល់ដៃ`) + persistent floating **Music Disc Toggle** + **KH/EN Language Pill**.

---

## Proposed Changes & Code Blueprints

### Project Directory Layout (`f:\Personal\Wedding`)

```text
f:\Personal\Wedding/
├── docker-compose.yml                    # Local PostgreSQL 16 service
├── drizzle.config.ts                     # Drizzle Kit migrations config
├── next.config.ts                        # next-intl plugin + image remote/local config
├── package.json
├── messages/
│   ├── km.json                           # Complete Khmer UI translations (default)
│   └── en.json                           # Complete English UI translations
├── public/
│   ├── audio/                            # Royalty-free traditional instrumental samples
│   └── uploads/                          # Local dev media upload storage (gitignored)
└── src/
    ├── proxy.ts                          # next-intl locale routing middleware (km/en)
    ├── i18n/
    │   ├── routing.ts                    # defineRouting({ locales: ['km', 'en'], defaultLocale: 'km' })
    │   ├── navigation.ts                 # createNavigation(routing)
    │   └── request.ts                    # getRequestConfig
    ├── db/
    │   ├── index.ts                      # pg Pool + drizzle instance
    │   ├── schema.ts                     # All PostgreSQL tables, relations & JSONB types
    │   └── seed.ts                       # Realistic royal Khmer demo wedding seed script
    ├── lib/
    │   ├── auth.ts                       # Better Auth server instance (drizzleAdapter)
    │   ├── auth-client.ts                # Better Auth React client
    │   ├── khmer/
    │   │   ├── lunar-date.ts             # @thyrith/momentkh + Khmer digit formatter
    │   │   ├── khqr.ts                   # ts-khqr EMVCo payload + QR DataURL helper
    │   │   ├── honorifics.ts             # Standard Khmer honorifics & greeting builder
    │   │   └── ceremony-presets.ts       # Authentic Khmer ceremony schedule & wording templates
    │   ├── theme/
    │   │   ├── presets.ts                # 5 curated Khmer Heritage Theme presets
    │   │   └── tokens.ts                 # ThemeConfig -> CSS custom properties compiler
    │   ├── storage/
    │   │   ├── index.ts                  # StorageProvider interface + factory
    │   │   ├── local.ts                  # Local disk + sharp WebP optimizer
    │   │   └── r2.ts                     # Cloudflare R2 / S3 adapter
    │   └── validators/
    │       ├── wedding.ts                # Zod schemas for theme, content, sections
    │       ├── guest.ts                  # Zod schemas for Guest CRM & Excel import
    │       └── operations.ts             # Zod schemas for RSVP, Wishes, Check-In, Chong Dai
    ├── app/
    │   ├── [locale]/
    │   │   ├── layout.tsx                # Google Khmer/Latin fonts + NextIntlClientProvider
    │   │   ├── page.tsx                  # Showcase landing page + interactive theme switcher
    │   │   ├── (auth)/
    │   │   │   ├── login/page.tsx
    │   │   │   └── register/page.tsx
    │   │   ├── w/[slug]/
    │   │   │   ├── page.tsx              # Public SSR Invitation (reads ?g=token)
    │   │   │   ├── opengraph-image.tsx   # Dynamic 1200x630 Telegram/FB per-guest OG card
    │   │   │   └── live-wall/page.tsx    # Fullscreen LED Banquet Hall Wishes & Photo Wall
    │   │   └── dashboard/
    │   │       ├── layout.tsx            # Authenticated Operate-mode shell
    │   │       ├── page.tsx              # Weddings list + create new wedding wizard
    │   │       └── [weddingId]/
    │   │           ├── page.tsx          # Overview analytics (opens, RSVPs, headcount, gifts)
    │   │           ├── customize/page.tsx# Live Split-Screen Visual Customizer Studio
    │   │           ├── content/page.tsx  # Bilingual Couple, Parents, Schedule, Venue, KHQR editor
    │   │           ├── gallery/page.tsx  # Photo/Video & Audio manager
    │   │           ├── guests/page.tsx   # Guest CRM, Honorifics, Excel Import/Export, Telegram Share
    │   │           ├── tables/page.tsx   # 10-Seat Banquet Table Seating Planner
    │   │           ├── checkin/page.tsx  # Mobile QR Reception Check-in Scanner
    │   │           ├── ledger/page.tsx   # Chong Dai (ចំណងដៃ) USD/KHR Gift Book + Excel Export
    │   │           └── wishes/page.tsx   # Wishes moderation + Live Wall launch controls
    │   └── api/
    │       ├── auth/[...all]/route.ts    # Better Auth handler
    │       ├── weddings/                 # CRUD, theme patch, publish
    │       ├── public/[slug]/
    │       │   ├── open/route.ts         # Track personalized link open
    │       │   ├── rsvp/route.ts         # Submit/update guest RSVP + issue QR pass
    │       │   ├── wishes/route.ts       # List & post blessings (rate-limited)
    │       │   └── khqr/route.ts         # Generate dynamic EMVCo KHQR payload
    │       ├── guests/                   # CRUD, bulk Excel import/export
    │       ├── tables/                   # CRUD + assign/unassign guests
    │       ├── checkin/route.ts          # Scan QR pass -> check in + return table info
    │       ├── ledger/                   # Chong Dai CRUD + summary + Excel export
    │       └── upload/route.ts           # Authenticated sharp WebP/MP3 upload
    └── components/
        ├── khmer-art/                    # Pure SVG Kbach corners, arches, crests, doors
        ├── invitation/
        │   ├── InvitationRenderer.tsx    # Master renderer used by BOTH /w/[slug] & Live Customizer!
        │   ├── AmbientParticlesCanvas.tsx
        │   ├── MusicPlayerDisc.tsx
        │   ├── entrance/                 # PalaceDoorsGate, SilkEnvelopeGate, LotusArchGate
        │   └── sections/                 # All 12 modular invitation sections
        └── dashboard/
            ├── CustomizerStudio.tsx      # Split-screen editor + live Mobile/Desktop viewport
            ├── GuestCrmTable.tsx         # Honorific badges, Telegram share modal, bulk Excel
            ├── TablePlannerBoard.tsx     # Visual 10-seat round banquet table cards
            ├── QrCheckInScanner.tsx      # html5-qrcode mobile scanner + quick Chong Dai entry
            └── ChongDaiLedger.tsx        # Real-time USD/KHR totals & search/filter table
```

> [!TIP]
> **Key Architectural Decision — Single Shared `InvitationRenderer`**: Both the public `/w/[slug]` route and the Dashboard Live Customizer render the **exact same `<InvitationRenderer />` component**. In the Customizer, draft state updates React state + CSS custom properties directly in-memory for zero-latency 60fps previewing—no iframe lag, no mismatched styles between preview and live invitation.

---

### Key Technical Blueprints

#### [NEW] `src/db/schema.ts` — Strongly-Typed Relational + JSONB Core Schema

```typescript
import {
  pgTable, uuid, text, integer, bigint, numeric, boolean, timestamp, date, jsonb, index, uniqueIndex,
} from "drizzle-orm/pg-core";

export type BilingualText = { km: string; en: string };

export interface ThemeConfig {
  presetId: "royal-khmer-gold" | "crimson-silk" | "lotus-ivory" | "emerald-palace" | "blush-romduol";
  colors: {
    bg: string;
    paper: string;
    ink: string;
    muted: string;
    gold: string;
    goldLight: string;
    accent: string;
    btnBg: string;
    btnInk: string;
  };
  fonts: {
    khmerDisplay: "Moul" | "Moulpali" | "Taprom";
    khmerBody: "Noto Serif Khmer" | "Suwannaphum" | "Kantumruy Pro";
    latinDisplay: "Cormorant Garamond" | "Playfair Display" | "Cinzel";
  };
  entranceStyle: "palace-doors" | "silk-envelope" | "lotus-arch";
  particleEffect: "gold-dust" | "romduol-petals" | "lotus-petals" | "none";
  kbachStyle: "angkor-classic" | "royal-filigree" | "minimal-lotus";
  useKhmerNumerals: boolean;
}

export interface SectionOrderItem {
  id:
    | "hero" | "parents" | "countdown" | "story" | "schedule"
    | "venues" | "gallery" | "rsvp" | "gifts" | "wishes" | "closing";
  enabled: boolean;
}

export interface KhqrAccountConfig {
  id: string;
  label: string;              // e.g. "ABA Bank (Groom)"
  currency: "USD" | "KHR";
  mode: "static_image" | "emvco_dynamic";
  staticQrImageUrl?: string;
  bakongAccountId?: string;   // e.g. "sokha_chan@aba"
  merchantName?: string;
  merchantCity?: string;
  accountNumber?: string;
}

export const weddings = pgTable("weddings", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  slug: text("slug").notNull().unique(),
  status: text("status", { enum: ["draft", "published", "archived"] }).notNull().default("draft"),
  primaryLocale: text("primary_locale", { enum: ["km", "en"] }).notNull().default("km"),
  weddingDate: date("wedding_date").notNull(),
  themeConfig: jsonb("theme_config").$type<ThemeConfig>().notNull(),
  sectionsConfig: jsonb("sections_config").$type<SectionOrderItem[]>().notNull(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
  khqrAccounts: jsonb("khqr_accounts").$type<KhqrAccountConfig[]>().notNull().default([]),
  musicUrl: text("music_url"),
  musicTitle: text("music_title"),
  autoApproveWishes: boolean("auto_approve_wishes").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const banquetTables = pgTable("banquet_tables", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  tableNumber: integer("table_number").notNull(),
  label: text("label").notNull(), // e.g., "VIP - គ្រួសារកូនក្រមុំ"
  capacity: integer("capacity").notNull().default(10),
  zone: text("zone").default("main"),
});

export const guests = pgTable(
  "guests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
    tableId: uuid("table_id").references(() => banquetTables.id, { onDelete: "set null" }),
    inviteToken: text("invite_token").notNull(),
    honorific: text("honorific").notNull().default("លោក/លោកស្រី"),
    fullName: text("full_name").notNull(),
    side: text("side", { enum: ["groom", "bride", "mutual"] }).notNull().default("mutual"),
    groupTag: text("group_tag").notNull().default("friends"),
    phone: text("phone"),
    telegramHandle: text("telegram_handle"),
    maxPartySize: integer("max_party_size").notNull().default(2),
    openedAt: timestamp("opened_at"),
    openCount: integer("open_count").notNull().default(0),
    checkedInAt: timestamp("checked_in_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("guests_wedding_token_idx").on(t.weddingId, t.inviteToken),
    index("guests_wedding_idx").on(t.weddingId),
  ]
);

export const rsvps = pgTable("rsvps", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
  responderName: text("responder_name").notNull(),
  attendance: text("attendance", { enum: ["attending", "declined", "maybe"] }).notNull(),
  partySize: integer("party_size").notNull().default(1),
  sessionChoice: text("session_choice", { enum: ["morning", "evening", "both"] }).notNull().default("evening"),
  dietaryNote: text("dietary_note"),
  qrPassCode: text("qr_pass_code").notNull().unique(),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export const giftsLedger = pgTable("gifts_ledger", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
  giverName: text("giver_name").notNull(),
  amountUsd: numeric("amount_usd", { precision: 10, scale: 2 }).notNull().default("0.00"),
  amountKhr: bigint("amount_khr", { mode: "number" }).notNull().default(0),
  method: text("method", {
    enum: ["cash", "aba_khqr", "bakong_khqr", "acleda", "wing", "other"],
  }).notNull().default("cash"),
  note: text("note"),
  recordedBy: text("recorded_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

---

#### [NEW] `src/lib/khmer/lunar-date.ts` — Automatic Khmer Lunar Calendar & Numerals

```typescript
import * as momentkh from "@thyrith/momentkh";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

export function toKhmerDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

export function formatKhmerLunarDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const khDate = momentkh.fromGregorian(y, m, d);
  // e.g. "ថ្ងៃអាទិត្យ ១៥កើត ខែមាឃ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩"
  return momentkh.format(khDate);
}
```

---

#### [NEW] `src/lib/khmer/khqr.ts` — Authentic Bakong EMVCo KHQR Payload & QR Generator

```typescript
import { KHQR, CURRENCY, TAG } from "ts-khqr";
import QRCode from "qrcode";

export interface GenerateKhqrInput {
  accountID: string;        // e.g. "sokha_chan@aba"
  merchantName: string;     // Max 25 chars per EMVCo spec
  merchantCity?: string;
  currency: "USD" | "KHR";
  amount?: number;          // Optional: omit or 0 for open-amount static KHQR
  purpose?: string;
}

export async function generateKhqrPayload(input: GenerateKhqrInput) {
  const res = KHQR.generate({
    tag: TAG.INDIVIDUAL,
    accountID: input.accountID,
    merchantName: input.merchantName.slice(0, 25),
    merchantCity: input.merchantCity ?? "Phnom Penh",
    currency: input.currency === "USD" ? CURRENCY.USD : CURRENCY.KHR,
    ...(input.amount && input.amount > 0
      ? { amount: input.amount, expirationTimestamp: Date.now() + 15 * 60 * 1000 }
      : {}),
    additionalData: {
      purposeOfTransaction: input.purpose ?? "Wedding Gift",
    },
  });

  if (res.status.code !== 0 || !res.data?.qr) {
    throw new Error(res.status.message || "Failed to generate KHQR payload");
  }

  const qrDataUrl = await QRCode.toDataURL(res.data.qr, {
    width: 320,
    margin: 2,
    color: { dark: "#1C1917", light: "#FFFFFF" },
  });

  return { qrString: res.data.qr, md5: res.data.md5, qrDataUrl };
}
```

---

#### [NEW] `src/lib/theme/tokens.ts` — Zero-Overhead CSS Custom Property Compiler

```typescript
import type { CSSProperties } from "react";
import type { ThemeConfig } from "@/db/schema";

export function themeToCssVars(theme: ThemeConfig): CSSProperties {
  return {
    "--w-bg": theme.colors.bg,
    "--w-paper": theme.colors.paper,
    "--w-ink": theme.colors.ink,
    "--w-muted": theme.colors.muted,
    "--w-gold": theme.colors.gold,
    "--w-gold-light": theme.colors.goldLight,
    "--w-accent": theme.colors.accent,
    "--w-btn-bg": theme.colors.btnBg,
    "--w-btn-ink": theme.colors.btnInk,
    "--w-font-kh-display": `var(--font-${theme.fonts.khmerDisplay.toLowerCase().replace(/\s+/g, "-")})`,
    "--w-font-kh-body": `var(--font-${theme.fonts.khmerBody.toLowerCase().replace(/\s+/g, "-")})`,
    "--w-font-en-display": `var(--font-${theme.fonts.latinDisplay.toLowerCase().replace(/\s+/g, "-")})`,
  } as CSSProperties;
}
```

---

## Phased Execution Roadmap

### Phase 1: Foundation, Database, Auth & Khmer Core Engine
- Initialize Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 project inside `f:\Personal\Wedding`.
- Configure `docker-compose.yml` (PostgreSQL 16), Drizzle ORM schema (`src/db/schema.ts`), initial migration, and `src/db/seed.ts` (seeding a complete royal Khmer demo wedding `"sokha-and-dara"` with sample ceremonies, 25 Khmer/English guests, 4 banquet tables, wishes, and sample Chong Dai records).
- Configure `next-intl` (`km` default + `en`, `src/proxy.ts`) and `Better Auth` (`/api/auth/[...all]`, login/register UI).
- Implement Khmer domain core (`lunar-date.ts`, `khqr.ts`, `honorifics.ts`, `ceremony-presets.ts`) with unit tests.

### Phase 2: Khmer Kbach SVG Engine, Animations & Full Public Invitation Experience
- Craft the parametric SVG Khmer art library (`KbachCorner`, `AngkorArchFrame`, `PhnhiTesDivider`, `RomduolCrest`, `PalaceDoorRelief`, `GuestPlaqueFrame`).
- Implement the 5 Khmer Heritage Theme Presets and `themeToCssVars` engine.
- Build the 3 selectable entrance gates (`PalaceDoorsGate`, `SilkEnvelopeGate`, `LotusArchGate`), `AmbientParticlesCanvas`, and `MusicPlayerDisc` (with mobile autoplay unlock).
- Build all 12 modular sections inside `<InvitationRenderer />`, wired to `/w/[slug]` (with personalized `?g=[token]` greeting + link-open tracking) and dynamic per-guest OpenGraph cards (`/w/[slug]/opengraph-image.tsx`).
- Build the interactive landing showcase page (`/`) with instant live theme previewing.

### Phase 3: Split-Screen Live Visual Customizer & Content Studio
- Build `/dashboard/[weddingId]/customize`: Split-screen studio with instant live Mobile (`390×844`) & Desktop viewport preview powered by the shared `<InvitationRenderer />`.
- Controls for: Theme Presets, Color Pickers, Khmer/Latin Font Pairing, Entrance Gate Selector, Particle FX Selector, Kbach Style, Khmer Numerals toggle, and Drag-and-Drop / Toggle Section Ordering.
- Build `/dashboard/[weddingId]/content` & `/gallery`: Bilingual `{ km, en }` editor for Couple, Parents, Ceremony Schedule (with "Load Traditional Khmer Template" 1-click button), Venues + Google Maps link resolver, Pre-Wedding Photo uploader (`sharp` WebP compression), Background Audio picker, and KHQR Bank Setup.

### Phase 4: Guest CRM, Bulk Excel, Telegram Share & RSVP System
- Build `/dashboard/[weddingId]/guests`: Full Guest CRUD with Khmer Honorifics, Groom/Bride side & VIP grouping, link-opened indicator (`Opened 3x`), one-click **Copy Personalized Link**, and **Open in Telegram** with pre-crafted formal Khmer invitation message.
- Implement **Bulk Excel / CSV Import** (with downloadable Khmer/English template + row-level validation) and **Excel Export** via `xlsx`.
- Complete public RSVP submission API (`/api/public/[slug]/rsvp`), guest pass QR generation, and Dashboard Overview analytics cards.

### Phase 5: Wedding-Day Operations Suite & Production Hardening
- Build **Banquet Table Planner (`/tables`)**: Visual 10-seat circular table cards with guest assignment & capacity warnings.
- Build **Mobile Reception QR Check-In (`/checkin`)**: Camera QR scanner (`html5-qrcode`) + manual name search fallback showing guest honorific, party size, assigned table number, and 1-tap check-in.
- Build **Chong Dai Gift Ledger (`/ledger`)**: Dual USD & KHR running totals, filter by Cash / ABA KHQR / Bakong / ACLEDA / Wing, quick-add directly from Check-In, and Excel reconciliation export.
- Build **Wishes Moderation (`/wishes`)** & **Fullscreen LED Banquet Hall Live Wall (`/w/[slug]/live-wall`)** with automatic photo + blessing transitions.
- Run full automated test suite, visual mobile/desktop audit, accessibility & Khmer font clipping pass, and production build verification.

---

## Verification Plan

### Automated Tests
1. **Unit Tests (`pnpm test` via Vitest)**:
   - `src/lib/khmer/__tests__/lunar-date.test.ts` — verify exact Gregorian → Khmer Lunar Date (`ចន្ទគតិ / ព.ស.`) conversions and `toKhmerDigits` output.
   - `src/lib/khmer/__tests__/khqr.test.ts` — verify EMVCo TLV tags (`00`, `01`, `53`, `58`, `63` CRC16) for USD & KHR static and dynamic amounts, plus graceful validation errors on malformed IDs.
   - `src/lib/validators/__tests__/guest-import.test.ts` — verify Excel/CSV parsing, Khmer UTF-8 honorific preservation, and invalid row reporting.
   - `src/lib/theme/__tests__/tokens.test.ts` — verify all 5 presets emit complete valid CSS custom property maps.
2. **Typecheck & Production Build**:
   - `pnpm tsc --noEmit`
   - `pnpm build`
3. **End-to-End Flow Verification (Playwright)**:
   - Visit `/km/w/sokha-and-dara?g=<seeded-token>` at mobile viewport `390×844` → assert personalized Khmer honorific & guest name render on the 3D Palace Doors → click Open → assert doors open, sections reveal, countdown & Khmer Lunar date render → submit RSVP → assert Reception QR Pass appears → post a Khmer blessing wish → assert wish appears in feed.
   - Authenticate as seeded host → open `/dashboard/[id]/customize` → switch preset from `royal-khmer-gold` to `crimson-silk` → verify live preview updates immediately and persists on save.
   - Check in the RSVP'd guest QR code on `/checkin` and record a `$50` + `100,000 KHR` Chong Dai entry on `/ledger` → verify dashboard analytics totals update accurately.

### Manual Verification
1. **Khmer Typography & Ornament Polish**: Inspect rendered `Moul`, `Noto Serif Khmer`, and `Kantumruy Pro` text at `375px`, `390px`, `768px`, and `1440px` to verify zero clipped stacked consonants (`ជើងអក្សរ`), crisp gold SVG Kbach frames across all 5 themes, and WCAG AA contrast ratios.
2. **Animation & Reduced Motion**: Verify 60fps 3D Palace Door opening, Wax-Seal Envelope reveal, Blooming Lotus Arch, and smooth music fade-in on tap; confirm `prefers-reduced-motion: reduce` disables canvas particles and transitions cleanly.
3. **Telegram OpenGraph Preview Check**: Inspect `/w/sokha-and-dara/opengraph-image?g=<token>` directly in browser and verify `og:title`, `og:description`, and `og:image` tags contain the personalized Khmer guest invitation metadata.
