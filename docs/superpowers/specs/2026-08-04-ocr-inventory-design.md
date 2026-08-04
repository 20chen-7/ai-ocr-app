# OCR Inventory Management Design

## Goal

Turn the existing prototype into a usable inventory workflow: a user photographs
or selects an image, browser-side Tesseract extracts text, the Node BFF cleans
and resolves it against products, and a confirmed operation updates inventory
and writes an audit log.

## Scope

This slice delivers inventory CRUD and search, OCR resolution, inventory
adjustment, audit logging, and the connected scan-to-confirm user flow. It
retains Supabase, React/Vite, Express, and browser-side Tesseract. It does not
add a cloud vision provider, authentication integration, or batch imports.

## Architecture

```text
React camera or image input
  -> Tesseract.js raw text
  -> POST /api/ocr/resolve
  -> normalize + parse + candidate ranking
  -> verification or manual assignment
  -> POST /api/inventory/adjust
  -> Supabase inventory + audit_logs
```

The BFF owns all matching, inventory validation, database writes, and aggregate
queries. The client owns capture, OCR invocation, display state, and the final
user confirmation. No Supabase service key is exposed to the browser.

## BFF services and endpoints

- `ocrResolver`: normalize full/half-width text, trim whitespace, lowercase
  Latin text, apply bounded common OCR-confusion substitutions, extract SKU,
  product text, and quantity.
- `productMatcher`: rank inventory products and aliases by exact SKU, exact
  normalized name/alias, escaped literal regex candidate match, then normalized
  edit-distance similarity. The response includes alternatives and a score from
  0 to 100.
- `inventoryService`: create, update, delete, list, and search products;
  applies inbound (+quantity), outbound (-quantity), or stocktake (=quantity)
  changes. It rejects invalid quantities and stock below zero.
- `auditService`: records action, prior quantity, resulting quantity, operator
  metadata, match confidence, and OCR source text alongside each adjustment.

Endpoints:

- `GET /api/inventory?query=&status=&limit=` returns server-ranked items.
- `POST /api/inventory`, `PATCH /api/inventory/:id`, and
  `DELETE /api/inventory/:id` provide product CRUD.
- `POST /api/ocr/resolve` accepts `{ rawText, action }` and returns parsed text,
  quantity, best match, alternatives, and `requiresManualSelection`.
- `POST /api/inventory/adjust` accepts `{ itemId, action, quantity, rawText,
  matchConfidence, operator }` and returns the updated item and audit record.

## Data model

Add `inventory_aliases` with product ID, alias text, and normalized alias. Add
transaction metadata to `audit_logs` as JSON or dedicated fields for action,
quantity, source text, and confidence. Add a database RPC or transactional BFF
operation for adjustments so quantity changes and audit writes succeed or fail
together.

## UI design

Audience: warehouse staff completing rapid, repeated stock movements. The page
job is to show what the system recognized and make the next action unambiguous.

Tokens: graphite `#172033` for operational surfaces; paper `#F8FAFC` for work
areas; cobalt `#315DE6` for confirmed system actions; signal green `#15803D`
for high-confidence matches; amber `#B45309` for review; red `#BE123C` for
blocked stock movement. Use the existing sans-serif typography for controls and
a tabular/monospace face for SKU, quantities, and confidence data.

The scanner is a camera-first surface. Its signature is a compact result rail
at the bottom of the live camera frame: each scanned line appears as a stable
row showing product, quantity, confidence, and state. It makes the physical
inventory label and the digital decision visible in one glance without adding
decorative effects.

```text
[ action: Inbound | Outbound | Stocktake ] [ camera controls ]
[                                                     camera ]
[ OCR result rail: product | quantity | confidence | review ]
[ Review recognized items ]
```

The verification view presents a dense list with editable quantity, raw OCR
text, selected product, score, and alternatives. A low score uses amber and
requires selection; a high score uses green but remains editable. The inventory
view has one primary search field, status filters, an icon-only add command
with a tooltip, and a tabular product list. Motion is limited to camera-state
and result-row transitions. Empty and error states state the next corrective
action plainly.

## Client data flow and performance

- Dynamically import Tesseract only when the capture action runs.
- Fetch independent inventory and audit data in parallel where a view needs
  both. Avoid duplicate in-flight requests and use an abort controller when a
  view unmounts.
- Keep raw OCR text, action, and selected candidate in a single scan-session
  state object. Derive filtered results during render rather than duplicating
  state in effects.
- Debounce inventory search; display the previous list while the new request is
  pending; only render expensive candidate lists when they are open.

## Error handling

- Camera permission, no detected text, parse failure, network failure, missing
  match, low confidence, invalid quantity, and insufficient stock each have
  separate actionable UI states.
- A resolve failure never changes stock. An adjustment failure preserves the
  verification selections so the user can retry.
- User-entered search is escaped before regex candidate construction. No user
  input is compiled as an unrestricted regular expression.

## Testing and acceptance criteria

- Unit test normalization, SKU/quantity extraction, candidate ranking, and
  inbound/outbound/stocktake calculations.
- Test the adjustment transaction's insufficient-stock behavior and audit-log
  creation.
- Type-check and production-build the client and start the BFF successfully.
- Manually validate camera/manual selection, high-confidence confirmation,
  low-confidence assignment, inventory CRUD/search, and all three actions.

## Design self-review

The visual direction is intentionally operational rather than a generic
dashboard: the camera result rail is tied to the physical scan workflow, and
color is reserved for confidence and irreversible stock states. The API
contracts, data model, and error states align with the stated browser-OCR and
BFF ownership boundaries. This scope is one implementation slice and contains
no unresolved placeholders.
