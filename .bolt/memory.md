# Project memory

## Product intent & audience

- Academic web application for Indonesian undergraduate programs
- Manages thesis examinations (sidang skripsi) and proposal seminar schedules (seminar proposal)
- Primary language: Bahasa Indonesia for all UI text
- User roles: public viewers (dashboard), authenticated admins (management)
- Core features: public dashboard, login page, admin dashboard

## Brand personality & voice

- Professional, institutional academic tone
- Formal Bahasa Indonesia terminology (sidang, seminar proposal, skripsi)
- Trustworthy and authoritative — suited for university stakeholders

## Visual design & UX direction

- Custom `navy` color palette defined in Tailwind config (primary brand color)
- Clean, production-quality design — not generic or cookie-cutter
- Multi-page navigation: public dashboard → login → admin dashboard
- Icons sourced from lucide-react
- Components organized under `@/components/`, pages under respective routes

## Decisions, constraints & rationale

- Stack: Vite + React + JSX + Tailwind CSS + Lucide React (no extra UI packages)
- Path alias `@/` → `src/` used for all project module imports
- Build and type-check verified clean after initial page creation
- Dev server may emit stale errors mid-write; always confirm with rebuild before treating as real failures
- Tailwind config extended with custom `navy` color tokens for consistent branding

## Open questions & assumptions

- Backend/data source for thesis and seminar schedules not yet specified
- Admin authentication mechanism and access control details TBD
- Specific data fields and entity relationships for exams/seminars not yet defined
- Deployment target and environment configuration unknown