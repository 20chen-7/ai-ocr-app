# AI OCR Inventory App

## Project purpose

This project is an OCR-assisted inventory management application. It uses React
for the client, Express as a BFF, Supabase for persistence, and browser-side
Tesseract.js for image-to-text recognition.

## Architecture

- `src/`: React 19 + Vite UI.
- `src/lib/ocr.ts`: browser-side Tesseract OCR integration. OCR must remain in
  the browser unless the product direction explicitly changes.
- `server/index.ts`: Express BFF. Keep AI-result normalization, fuzzy matching,
  inventory adjustments, search, and audit-log aggregation here rather than in
  React components.
- `supabase_schema.sql`: Supabase schema and seed data.

## Product decisions

- Scan actions are `inbound`, `outbound`, and `stocktake`; inbound is the
  default.
- The client sends OCR raw text and the selected action to the BFF.
- The BFF normalizes full/half-width characters, case, whitespace, and common
  OCR-confused characters; it extracts product candidates and quantities.
- Product resolution order: exact SKU, exact normalized name/alias, regex
  candidate match, then similarity-ranked fuzzy matching.
- High-confidence results can be confirmed directly. Low-confidence results
  require user selection in the manual-assignment view.
- Inventory writes must create an audit record. Outbound changes must reject
  quantities that would make stock negative. Stocktake sets the absolute
  quantity rather than applying a delta.

## Engineering conventions

- Preserve the existing React, Tailwind, Lucide, and motion patterns.
- Keep all database calls in the BFF. Do not expose Supabase service-role
  credentials to the browser.
- Prefer typed request and response contracts in `src/types.ts` and small BFF
  services instead of putting business logic in route handlers.
- Search APIs must support safe literal/regex candidate matching and similarity
  scoring. Treat user-provided regex as data, not executable patterns.
- Add focused tests for normalization, quantity parsing, match ranking, and the
  three inventory-adjustment actions.

## Commands

- `npm run dev` starts Vite on port 3000.
- `npm run server` starts the Express BFF on port 4000.
- `npm run lint` runs TypeScript checks.
- `npm run build` builds the client.

## Environment

Create `.env.local` from `.env.example` and configure `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` for the BFF. `GEMINI_API_KEY` is not needed for the
chosen browser-side OCR implementation.
