# ARC18 — project roadmap (build checklist)

**Normative product rules, roles, and permission matrix:** [project-spec.md](project-spec.md).  
**Public narrative (non-normative):** [README.md](README.md).

This file is a **checkable build roadmap** for humans and agents: when behaviour lands in `main`, update tasks in the **same change** as the feature where practical. **Incomplete:** `- [ ]` only. **Complete:** tick the Markdown checkbox, then a **space**, then **✅** (U+2705, white heavy check mark)—same line, **only** when done; never add **✅** to open tasks.

**Last reviewed:** 2026-09-07 (repository snapshot below; member profile self-service).

---

## How to use (agents and maintainers)

- Treat [project-spec.md](project-spec.md) as the **authority** for permissions and domain rules; do **not** mark RBAC or capability items complete without checking **§3.2**.
- When ticking a box, follow the **complete** line convention from the paragraph above; prefer a **PR or commit reference** in your own notes; keep this file free of transient links if you prefer.
- If implementation **deliberately** diverges from the spec, add a short comment in the PR and **do not** tick the spec-aligned box until the spec is updated or the gap is listed here with an explicit **exception** checkbox.
- **MVP** scope (showcase + **Admin-managed landing gallery**) is **normative** in [project-spec.md](project-spec.md) **§2**, **§3.2**, and **§10.1**; this file adds **checkable** delivery tasks only.

---

## Current snapshot (repository vs roadmap)

The **public** Nuxt shell is in place (landing **one-pager** with an Admin-editable **featured event** (`website_config` key **`featured_event`**, public GET + Admin GET/PATCH) and the **Informations** section (`/infos` redirects to `/#informations`), **contact footer** on the landing and Actualités (`/contact` redirects to `/#contact`) with a **contact form**: name, email, message; client validation, `POST /api/contact`, and transactional mail via Mailtrap when runtime mail settings are configured—recipient resolved from admin **site settings** with **`DEFAULT_CONTACT_EMAIL`** env / **`runtimeConfig.public.defaultContactEmail`** fallback—see `.env.example`). French-oriented navigation (club glyph → Accueil, Infos, Contact footer anchor; member links in the account menu). **Legal pages:** public **`/legal-notice`** and **`/privacy-policy`**, footer links, contact-form GDPR notice (no consent checkbox), login privacy link; **legal identity** fields on `site_settings` (registered office, publication director, RNA/SIRET, host) for LCEN interpolation; internal [`docs/legal/`](docs/legal/) processing record and bureau checklist. **Site settings** (v1.1): contact email, club address, Instagram/Facebook profile URLs in `website_config` key **`site_settings`** (public **`GET /api/website-config/site-settings`**, Admin GET/PATCH, **`useSiteSettings`**, admin form under **`/admin`** → Gestion du site → Paramètres du site; Contact, **`SocialSection.vue`**, and **`/feed`** read merged settings with unified **`DEFAULT_CONTACT_EMAIL`** / **`runtimeConfig.public.defaultContactEmail`** fallback). **Public copy** on Accueil welcome, Infos prologue, tarifs, and philosophy is Admin-editable **in place** (`website_config` keys **`homepage_welcome`**, **`infos_introduction`**, **`tarifs`**, **`club_philosophy`**; public GET + Admin PATCH; gear beside each section title). **Infos créneaux** (v1.2): `website_config` key **`opening_hours`** (public **`GET /api/website-config/opening-hours`**, Admin GET/PATCH, **`useOpeningHours`**, editable Infos title); **Admins** edit **in place** in the landing Informations section. **Actualités** UI shell exists at **`/feed`** (nav between Accueil and Infos, label **Actualités**, **`facebook_feed`** feature flag, mock posts, route gate)—**Graph API / server fetch deferred** (Facebook group API limitation; see `docs/temporary/facebook-feed-backend-v0.8.md`). **JWT cookie auth** per project-spec §3.3: **`/login`** posts to `POST /api/auth/login` with **`credentials: 'include'`** and receives a **session** snapshot (`id`, `name`, `public_name`, `roles`); **`GET /api/auth/session`** feeds the **`useAuthUser`** composable for UI gating; the site header shows an account dropdown (or drawer **Paramètres**) and calls **`POST /api/auth/logout`** to sign out. **`/settings`** is a self-service surface for any authenticated user (account name, e-mail change via OTP to the new address, password change, own revoke with password step-up; last Admin cannot self-revoke). **Route protection** redirects unauthenticated visitors away from **`/admin`**, **`/competitions`**, and **`/settings`** (and legacy **`/club`** references where still present); **`/competitions`** and **`/feed`** are also blocked when their feature flags are off. User **roles** live in the **`auth_user_role`** joint table (**multiple roles** per user); Nitro handlers use **`requireRoles`** with **explicit** role allow-lists (**no implicit `developer` bypass**; use **`requireDeveloper`** for maintainer-only routes)—**not** the **inherited** Admin > Manager > Member model in project-spec §3.1. The landing **carousel** now reads an **Admin-curated** set from `website_config`; gallery images are stored in configured CDN/object storage (Sirv), and Admin can upload, rename, and delete images from the **`/admin`** picture management surface and related APIs. **Developer-only feature flags** are stored remotely under `website_config` key **`feature_flags`** (shared registry in code, public read via **`GET /api/website-config/feature-flags`**, admin PATCH for **`developer`** role only, toggles in **`/admin`** → Gestion du site). Prisma **`file`** is reserved for other assets (for example competition PDFs and related documents), not per-image landing-gallery storage. **Core back-office data** (archers, competitions, participations, users) has **DDD-shaped** use cases, Prisma models, and **protected** Nitro handlers using `requireRoles` in `server/utils/rbac.ts`. Authenticated **Member / Manager / Admin** can browse **`GET /api/competitions`** (competitions with nested participations and archer display names; **payment / registration** on each participation line are **redacted** on the wire for non-owners; **Admin** sees full statuses) and use **`/competitions`** in the Nuxt app (filterable card list; default date range from today; **Toutes** / **Les miennes** filter); Admin can **create competitions** and **add participants** from that page via modals, and can **search or create an archer** inline in the placement combobox. Remaining v1 staff UI is **edit/delete competitions** and **update/remove** participations (including fee/registration status — cards are read-only today). **`/admin` Gestion du club** has a **ClubPanel** member roster (server-filtered, paginated), invite, bind-shell, re-invite, revoke, Member ↔ Manager role set, inline **`public_name`** edit, shell **archive**, and archived-only **hard delete**. The bulk **`GET /api/participations`** export remains **Admin-only**. **Transactional mail** is wired for the **contact form**, **forgot-password** (`POST /api/auth/forgot-password`, Mailtrap template), recovery links targeting **`/reset-password?t=…`** with **completion** via **`POST /api/auth/reset-password`**, and **member invitations** (`POST /api/invitations` + Mailtrap template id `template-mail-placeholder`, completion at **`/accept-invite?t=…`** via **`POST /api/auth/accept-invitation`**). Other **fee-reminder**-style mail remains **not** implemented. **Member invite, bind-shell, revoke, and Member ↔ Manager role set** are **Admin-only** (see project-spec §3.2; developer-only Admin demote). **Calendars**, **Competition Listener**, and **AI-assisted** discovery are **not** implemented.

---

## Phase dependency overview

```mermaid
flowchart TD
  mvp[MVP_showcase_plus_gallery]
  v05[v0.5_auth_delivery]
  v08[v0.8_facebook_feed]
  v11[v1.1_site_settings]
  v12[v1.2_editable_content]
  v1[v1_back_office_data]
  v15[v1.5_invites_roles_admin]
  v2[v2_calendars]
  v25[v2.5_fee_polish_optional]
  v3[v3_listener]
  v4[v4_AI_assisted]
  mvp --> v05
  v05 --> v08
  v08 --> v11
  v11 --> v12
  v05 --> v1
  v1 --> v15
  v15 --> v2
  v2 --> v25
  v25 --> v3
  v2 --> v3
  v3 --> v4
```

Later phases assume earlier ones are **actually** complete (not only partially). **v0.8 → v1.1 → v1.2** (public-site admin) and **v1** (operations back-office) are **parallel tracks** after v0.5—see [project-spec.md](project-spec.md) §10.1 note.

---

## MVP — Public showcase + Admin-managed landing gallery

**Spec reference:** [project-spec.md](project-spec.md) §2 (public website, **MVP landing gallery**), §3.2 (matrix row + explicit exclusions), §9 (security), §10.1 row **MVP**.

### Public showcase

- [x] ✅ **Landing** route and primary content (`app/pages/index.vue`).
- [x] ✅ **Infos** route (`app/pages/infos/`) — merged into the landing `#informations` section in the 2026 revamp.
- [x] ✅ **Contact** route (`app/pages/contact/`) — replaced by the contact footer in the 2026 revamp.
- [x] ✅ **Contact form** in the contact footer: fields **name**, **email**, and **message** (subject dropped in the 2026 revamp); validation, accessible labels, and a secure delivery path (API + mail or equivalent—align with [project-spec.md](project-spec.md) §9).
- [x] ✅ **Social:** prominent Instagram and Facebook links driven by configurable URLs (see `public` runtime config and `SocialSection.vue`; now in the contact footer and Découvrir cards since the 2026 revamp).
- [x] ✅ **French-first** public navigation labels and tone (adjust remaining copy as needed).

### Staff-managed landing gallery (Admin only)

_Order: persistence and authenticated Admin surfaces before exposing mutations; then wire the public carousel._

- [x] ✅ **Persistence:** landing-gallery binaries live in configured CDN/object storage, while carousel curation lives in JSON website config; Prisma `file` is for other assets (for example competition PDFs and related documents).
- [x] ✅ **Admin authentication** sufficient to protect gallery routes (can be the first slice of full login delivery; must satisfy §3.2 for who may upload).
- [x] ✅ **Admin-only API** (or server actions) for **upload** with validation (size, type, rate limits as appropriate).
- [x] ✅ **Admin-only API** for **curating the landing carousel** (which stored images appear, and **order** if required by design).
- [x] ✅ **Public read path** for the landing carousel that reads the **curated** set (no reliance on hard-coded arrays in the carousel component for production).
- [ ] **Security hardening:** keep tightening upload validation (size, type, and rate limits) and any future draft/non-public asset controls; role-based authorisation for upload/curation is in place and must remain aligned with project-spec §9.

### MVP exit criteria (self-check)

- [x] ✅ A visitor can submit the **contact form** (name, email, message) from the contact footer and staff receive or can act on the message per your chosen delivery mechanism.
- [x] ✅ A visitor sees the **same** public areas as today, but the **carousel** reflects **club-managed** content.
- [x] ✅ Only **Admin** (per matrix; see §3.2) can change gallery content.

---

## v0.5 — Authenticated experience foundation

**Spec reference:** [project-spec.md](project-spec.md) §3 (authentication and authorisation), §3.3 (session model).

- [x] ✅ **Login** page (and flow) in Nuxt that calls `POST /api/auth/login` with **`credentials: 'include'`**.
- [x] ✅ **Logout** control that calls `POST /api/auth/logout`.
- [x] ✅ **Session awareness** in the client (`useAuthUser`, fed by **`GET /api/auth/session`**—handlers stay thin).
- [x] ✅ **Route protection** for authenticated areas (**`/admin`**, **`/competitions`**, **`/settings`**).
- [x] ✅ **Fix navigation** so “Se connecter” / header actions do not target a missing route once login exists (`useSiteNavItems`, header).
- [x] ✅ Document for front-end agents: all mutating or private `fetch`/`$fetch` to same-origin APIs use **`credentials: 'include'`** per §3.3.
- [x] ✅ **Forgot-password request:** e-mail via Mailtrap template + `POST /api/auth/forgot-password`, JWT recovery token persisted on `token` (`forgot_password`).
- [x] ✅ **Reset-password completion:** `POST /api/auth/reset-password`, **`/reset-password?t=…`** page (`AuthFlowForm`), atomic password update + token `used_at`, session cookies + redirect home.
- [x] ✅ **Member settings:** `/settings` for any authenticated user; header dropdown + drawer **Paramètres**; `GET`/`PATCH /api/me`, change-password, e-mail OTP (new inbox), own revoke (password; last Admin blocked).

---

## v0.8 — Facebook feed (public Actualités tab)

**Spec reference:** [project-spec.md](project-spec.md) §2 (**Social feed**, **Actualités**), §3.2 (view public Actualités), §10.1 row **v0.8**.

**Depends on:** v0.5 (auth foundation; public route only—no login required for visitors).

- [x] ✅ **Public route** and nav item (`/feed`, label **Actualités** in `useSiteNavItems`; mock data until Graph API; see `docs/temporary/facebook-feed-backend-v0.8.md`).
- [ ] **Server-side Facebook fetch** (Graph API or approved alternative) with **caching** and env-based credentials (page ID, access token—never exposed to the client). _Deferred: Facebook group API limitation._ **Do not** add a client-side Facebook SDK or pixel (that would require a cookie banner).
- [ ] **Simple post list UI:** message snippet, date, thumbnail if available; each item links to the canonical Facebook post URL.
- [ ] **Empty / error state** with link to the club Facebook page (degraded mode per spec §2).
- [ ] **Tests** for fetch mapper and public API handler (no live Meta calls in CI).

---

## v1.1 — Site settings

**Spec reference:** [project-spec.md](project-spec.md) §2 (**Site settings**, **Contact**), §3.2 (edit site settings), §10.1 row **v1.1**.

**Depends on:** v0.5 (Admin auth for mutations). May follow v0.8 or ship in parallel.

- [x] ✅ **`website_config` key** + DTO for site settings (contact email, club address, Instagram/Facebook profile URLs).
- [x] ✅ **Legal identity** fields on the same DTO (registered office, publication director, RNA, optional SIRET, hosting provider) — optional empty strings until the bureau fills them.
- [x] ✅ **Admin GET/PATCH** under `/api/admin/website-config/…` (**Admin** role per §3.2).
- [x] ✅ **Public GET** for display values (no secrets).
- [x] ✅ Refactor **Contact** and **`SocialSection.vue`** to read public settings with env/runtime fallback (the contact footer reads the same settings since the 2026 revamp).
- [x] ✅ **Admin UI** under existing **Gestion du site** (`WebsitePanel`).
- [x] ✅ Reduce reliance on hard-coded mail/address in `app/pages/contact/index.vue` (page removed in the 2026 revamp).

---

## v1.2 — Editable public content

**Spec reference:** [project-spec.md](project-spec.md) §2 (**Editable public content**), §3.2 (edit public content blocks), §10.1 row **v1.2**.

**Depends on:** v1.1 recommended first (shared `website_config` admin patterns); v0.5 for Admin auth.

- [x] ✅ **POC — créneaux:** `website_config` key **`opening_hours`**, schema/seed, public GET, Admin GET/PATCH, **`useOpeningHours`**; **in-place edit on Infos** (Admin gear beside the section title); Contact **Quand ?** read-only from the same list (removed with the `/contact` page in the 2026 revamp).
- [x] ✅ **Tests** for opening-hours schema, get/patch use cases, and patch body parser.
- [x] ✅ Remaining **`website_config` keys** + schemas for homepage welcome, Infos intro, tarifs, and philosophy.
- [x] ✅ **Admin APIs** + in-place UI for those content blocks.
- [x] ✅ Public pages (Accueil welcome — `IntroductionSection.vue` until the 2026 revamp, now the hero — Infos prologue, tarifs, philosophy) load from public config with sensible seed defaults.
- [x] ✅ **Tests** for remaining content-block schemas and use cases.

---

## v1 — Back-office: archers, competitions, participations (data + staff operations)

**Spec reference:** [project-spec.md](project-spec.md) §4 (domain concepts), §5 (competitions and participations), §10.1 row **v1**.

### Backend / domain (already largely present — keep in sync as you ship UI)

- [x] ✅ **Prisma models** for archer, competition, participation (and related enums).
- [x] ✅ **Domain rules** for participation/competition combinations (`domain/participations/participation.rules.ts` and spec §4.3.1).
- [x] ✅ **Use cases** and **Nitro handlers** for CRUD on archers, competitions, participations (with `requireRoles` on each handler).
- [x] ✅ **Authenticated competitions browse UI** (`/competitions`): filterable card list (date range, search, Toutes / Les miennes), nested participations, status redaction per §3.2 — list view, not full calendar (see v2).
- [x] ✅ **Admin participation placement** from browse: modal (archer, départ/session, distance, target when required) via `useParticipation` → `POST /api/participations`.
- [x] ✅ **Admin competition creation** from browse: modal (title, place, dates, category, type, championship, price) via `useCompetition` → `POST /api/competitions`; `season_year` inferred server-side from `start_date`.
- [x] ✅ **Archer search + create** from the placement combobox (`ArcherSelect` / `useArcher` `listPage` + `create`) — no dedicated roster page.
- [ ] **Edit / delete competition** from browse (`PATCH`/`DELETE /api/competitions/:id` exist; `useCompetition` is create-only).
- [x] ✅ **Member roster edit / shell archive** — inline `public_name` edit (`PATCH /api/archers/:id`) + shell archive (`POST /api/archers/:id/offboard`) and hard delete of archived shells with participation cascade (`DELETE /api/archers/:id`, Admin Gestion du club). Competition browse combobox remains create-only for archers.
- [ ] **Update / remove participation** from browse, including fee and registration status (`useParticipation.update` / `remove` unused; `CompetitionParticipant` badges are read-only).
- [x] ✅ **Admin Gestion du club** ClubPanel + member roster (`/admin` club tab): server-filtered paginated list (`GET /api/members/roster`), invite, bind-shell, re-invite, revoke, role set (Member / Manager / Admin), inline rename; **`developer`** accounts omitted from roster.

### Permission reality check (spec §3.2)

- [x] ✅ **Create / edit competitions** and **assign participants** remain **Admin-only** in API handlers (matches matrix).
- [x] ✅ **Manager** capabilities from the matrix that appear **before** v1.5 (e.g. browsing competitions) have **matching** UI and APIs when you introduce Manager journeys (may overlap v0.5/v1.5).

---

## v1.5 — Invitations, role management, admin overview

**Spec reference:** [project-spec.md](project-spec.md) §3.2 (invite, promote/demote, revoke/unlink), §4.1–4.2 (Archer shell and Member linkage), §10.1 row **v1.5**.

**Depends on:** v0.5 (auth foundation) and v1 (data to attach people to).

- [x] ✅ **Email-based invitation** for **Admin** to onboard **Members**: create `auth_user` (invited) + linked archer, `POST /api/invitations`, invitation JWT + `token` row, Mailtrap template, **`/accept-invite`**. **Not** Manager invite. **Also:** bind existing unlinked archer shell via `POST /api/invitations/bind-archer` from the admin member roster.
- [x] ✅ **Invitation privacy notice:** e-mail template variables include **`privacy_policy_url`**; activation form shows an **information** notice + `/privacy-policy` (no public CGU checkbox).
- [ ] **RBAC** matches **inheritance** (Admin > Manager > Member) **or** document a deliberate exception and get product sign-off — today’s `requireRoles` uses **explicit** role lists (`server/utils/rbac.ts`).
- [x] ✅ **Promote** Member → Manager; **demote** Manager → Member (Admin-only per matrix): roster role picker + `PATCH /api/users/:id/role` (replaces the role set). Self-edit blocked. Any **Admin** may promote to **Admin**; only **`developer`** may demote an **Admin** (Admin-on-Admin demote is a UI no-op + info toast); last Admin is protected. **`developer`** is not assignable. RBAC inheritance unchanged (explicit allow-lists).
- [x] ✅ **Revoke** access and **unlink** login from **Archer** without deleting historical participations (Admin-only; **Archer shell** invariant in §4.1): `POST /api/users/:id/revoke`, roster `...` menu + confirm modal; deletes `auth_user` (roles/tokens cascade); archer shell remains.
- [ ] **Admin overview** surface: consolidated management for members, roles, and quick paths toward fee workflows (see also v2.5).

---

## Conformité légale (pré-v2)

**Spec reference:** [project-spec.md](project-spec.md) §2 (**Legal pages and GDPR**), §9. Internal record: [`docs/legal/registre-des-traitements.md`](docs/legal/registre-des-traitements.md), [`docs/legal/checklist-bureau.md`](docs/legal/checklist-bureau.md).

Covers the product through **v1.5** (not v2 calendars, not online payment). **No** public CGU (invitation-only member space). **No** cookie banner unless trackers are added. **No** CGV until distance selling.

- [x] ✅ **Legal notice** public page (`/legal-notice`) interpolating Admin legal identity (siège ≠ gymnasium).
- [x] ✅ **Privacy policy** (`/privacy-policy`): purposes, legal bases, retention, processors, rights, CNIL, session cookies.
- [x] ✅ **Footer** links (Mentions légales, Confidentialité) on the default layout.
- [x] ✅ **Contact form** GDPR art. 13 notice (information only — no consent checkbox).
- [x] ✅ **Login** link to `/privacy-policy`.
- [x] ✅ **Admin** legal identity section + image-rights reminder on picture management.
- [x] ✅ **Processing record** and **bureau checklist** under `docs/legal/`.
- [x] ✅ **Tests** for site-settings schema / merge / PATCH with optional legal fields.
- [x] ✅ **v1.5 invitation notice** — mail variable + activation form information notice.
- [ ] **Bureau:** fill legal identity before public production; confirm DPAs with Mailtrap, Sirv, and the host.

---

## Visual revamp (2026)

**Spec reference:** [project-spec.md](project-spec.md) §2 (**Navigation**, **Contact**). Designer mock-ups: ARC-18 site internet 2026 (desktop home + style sheet).

- [x] ✅ **Foundations:** light theme everywhere (forced dark removed), ARC-18 orange/grey palette, Newsreader + Jost (Futura PT stand-in), square corners; accessible darker orange for small text.
- [x] ✅ **Shell:** sticky header (glyph, uppercase nav, account menu, dark bar on scroll), **CONTACT** marquee band, black contact footer with form, crest, legal links, and affiliations.
- [x] ✅ **Featured event editing:** rich-text paragraphs (incl. `white` text colour), Admin-picked **background** (white, light grey, orange texture), **in-place** edit in the section's layout, picture **upload** to Sirv (`<SIRV_DIRECTORY>/marketing/promotion_picture.<ext>`, Admin-only route), gallery pick, or link.
- [x] ✅ **Home one-pager:** hero, featured event (Admin-editable `featured_event`), Découvrir cards, Philosophie + carousel, Informations (tarifs, créneaux); `/infos` redirects to `/#informations`; scroll-reveal (reduced-motion aware). Placeholder photos (Unsplash) until the club provides its own.
- [x] ✅ **La vie du club:** static page `/club-life` for signed-in users (photo strip, a typical session, split-screen chapters, moments of the year, club values), opened from its Découvrir card.
- [ ] **La vie du club content:** club to review the draft copy and provide its own photos (placeholders for now).
- [x] ✅ **Member surfaces:** compact footer on `/admin`, `/settings`, `/competitions`, the auth pages, and the legal pages; split login / password pages with the crest panel; error page inside the site shell; stacked tarifs and créneaux lists (Jost caps label, `->` detail).

---

## v2 — Calendars

**Spec reference:** [project-spec.md](project-spec.md) §6 (calendars), §10.1 row **v2**.

- [ ] **Public** calendar (or equivalent) of **available** club competitions — placement per product (dedicated route vs section).
- [ ] **Logged-in Member** calendar of **their** participations only (enforce §3.2 visibility).
- [ ] **APIs** that support member-scoped reads (today’s list participations handler is Admin-wide — extend or add endpoints as needed).

---

## v2.5 — Participation fee polish (optional milestone)

**Spec reference:** [project-spec.md](project-spec.md) §3.2 (payment status, one-click emails), §5 (notifications), §10.2 alternative row **v2.5**.

_Can ship after v2 or be pulled earlier if the club prioritises fee follow-up._

- [ ] **Admin overview** of **missing participation fees** (dashboard-style).
- [ ] **Mail port** + transactional email infrastructure.
- [ ] **One-click** (or similarly low-friction) **payment request / reminder** emails per participation, initiated by Admin.

---

## v3 — Competition Listener

**Spec reference:** [project-spec.md](project-spec.md) §7 (Competition Listener), §10.1 row **v3**.

- [ ] **Scheduled job** architecture (cron or hosted scheduler).
- [ ] **Fetcher** for configured federation listing URL(s) with **timeouts** and **degraded** behaviour when HTML changes.
- [ ] **Compliance:** respect robots.txt, terms of use, and rate limits.
- [ ] **Notification** path (email or in-app) when a relevant new entry appears.

---

## v4 — AI-assisted competition discovery

**Spec reference:** [project-spec.md](project-spec.md) §8 (future AI workflow), §10.1 row **v4**.

- [ ] **Trusted sources** list maintained by the club/maintainer.
- [ ] **Suggestion** workflow for competitions not yet in the pool, with **human confirmation** before publication.
- [ ] **Guardrails** for quality and safety (no automatic publish without confirmation).

---

## Changelog (roadmap file only)

| Date       | Change                                                                 |
| ---------- | ---------------------------------------------------------------------- |
| 2026-12-21 | **La vie du club:** static page `/club-life` for signed-in users, opened from the Découvrir card once signed in (visitors keep the Facebook link); draft copy and placeholder photos. |
| 2026-12-21 | **Mailtrap EU region:** transactional mail moves to Mailtrap's EU region via an in-house `fetch` client (`infrastructure/mail/mailtrap-eu.client.ts`; the official SDK cannot target EU hosts); `mailtrap` package removed; templates recreated in the EU account (real `passwordChanged` template replaces the placeholder); `MAILTRAP_INBOX_ID` renamed `MAILTRAP_SANDBOX_ID`. |
| 2026-12-16 | **Featured event editing:** rich text + `white` colour preset, `background` field (3 named backgrounds), in-place Admin editing, promotion picture upload (`POST /api/admin/website-config/featured-event/picture` → Sirv `<SIRV_DIRECTORY>/marketing/promotion_picture.<ext>`), gallery pick. |
| 2026-12-11 | **Release sync is manual:** no automatic merge of `main` back into `develop` after a release; **Sync develop with main** (`.github/workflows/sync-develop-with-main.yml`) is run by hand only after a hotfix merged straight to `main`. Supersedes the 2026-07-04 entry. |
| 2026-10-29 | **Visual revamp — member surfaces:** compact member footer, split auth pages, error page in the shell, stacked tarifs/créneaux lists. |
| 2026-10-29 | **Visual revamp — home one-pager:** hero, `featured_event` (Admin in-place edit), Découvrir, Philosophie + carousel, Informations; `/infos` → `/#informations`. |
| 2026-10-29 | **Visual revamp:** foundations + shell shipped; contact moves to a footer on every page (`/contact` redirect), form drops **subject**; nav reduced to Infos · Contact with member links in the account menu. |
| 2026-09-12 | **Password security:** `password_changed_at` invalidates older session JWTs on change/reset (current browser re-issued cookies); best-effort **password-changed warning e-mail** on settings change-password only. |
| 2026-09-07 | **Member settings:** `/settings` self-service (name, e-mail OTP, password, own revoke); header dropdown / drawer Paramètres; spec matrix + last-Admin self-revoke exception. |
| 2026-09-05 | **Shell archive:** roster `archived` status + `archived_only` filter; `POST /api/archers/:id/offboard`; hard delete requires archive; re-invite clears `offboarded_at`. |
| 2026-09-05 | **v1.5 promote/demote:** Admin roster role picker + `PATCH /api/users/:id/role` (replace role set with Member or Manager); self-edit blocked; Admin-on-Admin info toast; developer-only Admin demote; last Admin protected. Inheritance checkbox left open. |
| 2026-09-05 | **Member roster admin:** server filters/pagination, inline rename, shell delete, developer omission from roster; roadmap snapshot aligned with shipped invite/bind/revoke. |
| 2026-09-01 | **v1.5 member invite (Admin):** ClubPanel member table, invite modal, `InviteMember` + accept-invite; privacy notice on mail/form. Manager invite and promote/demote remain open. |
| 2026-09-01 | **v1 staff UI slice:** tick create/list already shipped (competition create, participation placement, inline archer search+create); replace the umbrella CRUD checkbox with remaining edit/delete, participation update, and Gestion du club. |
| 2026-08-31 | **v1.2 remaining content blocks:** in-place Admin edit for Accueil welcome, Infos intro, tarifs, and philosophy; créneaux title persisted (Infos only); Contact **Quand ?** unchanged. |
| 2026-08-26 | **v1.2 créneaux in-place edit:** Admin gear on Infos **Les créneaux**; edit mode matches public line order (initiation badge before audience); Créneaux accordion removed from Gestion du site. |
| 2026-08-25 | **Legal compliance (pre-v2):** `/legal-notice`, `/privacy-policy`, footer links, contact-form GDPR notice, legal identity on site settings, `docs/legal/` register and bureau checklist; v1.5 invitation privacy notice left open. |
| 2026-07-09 | **v1.1 site settings:** `site_settings` in `website_config`, public/admin APIs, `useSiteSettings`, admin Paramètres du site UI, Contact/Social/Feed wired; contact form recipient from settings with env fallback; snapshot updated; v0.8 server fetch noted deferred (Facebook group API). |
| 2026-07-04 | **Public site phases:** add **v0.8** (Facebook Actualités feed), **v1.1** (admin site settings), **v1.2** (editable Accueil/Infos content); update snapshot, dependency diagram, and spec cross-references. |
| 2026-07-04 | **Release sync:** after a **Release to Production** PR merges to `main`, GitHub Actions merges `main` back into `develop` (`.github/workflows/sync-develop-after-release.yml`) so release merge commits do not drift. |
| 2026-06-29 | **v1 browse UI:** authenticated **`/competitions`** overview (filters, card list, participation details, RBAC redaction); **`GET /api/competitions`** listing use case; snapshot and v1 checkboxes updated (PR #27). |
| 2026-05-01 | MVP gallery docs alignment: snapshot now reflects CDN/object-storage-backed gallery management (upload/rename/delete), `website_config` carousel curation, and clarified Prisma `file` scope for non-gallery assets (e.g. competition PDFs). |
| 2026-04-23 | MVP gallery admin: new **`/admin`** website panel with Sirv `/chapelle` preview selection, admin-only carousel curation API (`website_config`), and public carousel now reading remote config with fallback images. |
| 2026-04-23 | **v0.5**: forgot-password mail + **`/reset-password`** completion (session); snapshot updated (transactional mail beyond contact form only where listed). |
| 2026-04-22 | **v0.5**: **Logout** (header + `POST /api/auth/logout`), **`GET /api/auth/session`** / **`useAuthUser`**, **initial `/club` route protection**; snapshot reflects **`auth_user_role`** and explicit RBAC allow-lists; tick front-end **`credentials: 'include'`** doc (normative **§3.3**). |
| 2026-04-17 | **v0.5**: **Login** page (`/login`, `credentials: 'include'`); tick **Fix navigation** (link now resolves); snapshot updated. |
| 2026-04-17 | MVP **Public showcase**: mark **contact form** and related **MVP exit** criterion complete (implemented in d6aa11d—`POST /api/contact`, Mailtrap); refresh snapshot. |
| 2026-04-16 | MVP **Public showcase**: add **contact form** task (name, email, subject, message) and exit criterion; clarify snapshot (contact route vs form). |
| 2026-04-15 | Initial roadmap: phases MVP–v4, MVP includes Admin-managed carousel. Completed checklist lines use **✅** after `- [x]`. |
