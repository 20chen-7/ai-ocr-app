# OCR Inventory Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver browser-OCR inventory recognition, BFF fuzzy resolution, safe stock adjustments, and connected inventory management screens.

**Architecture:** Tesseract remains a client-only dependency and produces raw text. Focused Express services normalize and rank products, then apply validated inventory changes and audit logging through Supabase. React owns capture and confirmation state while calling typed BFF endpoints.

**Tech Stack:** React 19, Vite 6, TypeScript, Tailwind CSS 4, Express 4, Supabase JS 2, Tesseract.js, Vitest.

## Global Constraints

- Browser-side Tesseract is the only OCR provider in this implementation.
- BFF owns normalization, fuzzy matching, search, Supabase access, validation, and audit writes.
- Scan actions are `inbound`, `outbound`, and `stocktake`; inbound is the default.
- Outbound operations cannot make quantity negative; stocktake sets the absolute quantity.
- All successful inventory adjustments create an audit log.
- Escape user search before regex construction; never execute user-provided regex.
- Preserve the existing React, Tailwind, Lucide, and motion patterns.
- Use dynamic import for Tesseract and keep client requests abortable and deduplicated per view.

---

## File Structure

- `server/domain/types.ts`: shared BFF contracts for OCR resolution, candidates, search, and adjustments.
- `server/services/ocrResolver.ts`: deterministic cleaning and product/quantity extraction.
- `server/services/productMatcher.ts`: candidate preparation and ranking.
- `server/services/inventoryService.ts`: Supabase-backed inventory search, CRUD helpers, and adjustment orchestration.
- `server/index.ts`: thin request validation and HTTP routing.
- `src/types.ts`: client DTOs that mirror BFF response contracts.
- `src/lib/api.ts`: abortable client fetch helpers.
- `src/components/scan/*`: scanner action control, result rail, and verification list.
- `src/components/inventory/*`: searchable inventory table and product editor dialog.
- `src/App.tsx`: scan-session state and view transitions.
- `supabase_schema.sql`: aliases, audit metadata, and adjustment RPC migration.
- `server/services/*.test.ts`: BFF behavior tests.
- `src/lib/*.test.ts`: client API and transformation tests.

### Task 1: Establish typed contracts and test runner

**Files:**
- Modify: `package.json`
- Modify: `src/types.ts`
- Create: `server/domain/types.ts`
- Create: `server/services/ocrResolver.test.ts`

**Interfaces:**
- Produces `InventoryAction`, `OcrResolution`, `ProductCandidate`, and `InventoryAdjustment` for BFF routes and React state.
- Produces `npm run test` using Vitest.

- [ ] **Step 1: Write the failing OCR resolver contract test**

```ts
import { describe, expect, it } from 'vitest';
import { resolveOcrText } from './ocrResolver';

describe('resolveOcrText', () => {
  it('normalizes a quantity-labelled Chinese OCR line', () => {
    expect(resolveOcrText(' 康師傅 冰红荼  数量：１２ ')).toMatchObject({
      normalizedText: '康师傅冰红茶 数量:12',
      productText: '康师傅冰红茶',
      quantity: 12,
    });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -- server/services/ocrResolver.test.ts`

Expected: FAIL because the test script and `ocrResolver` module do not exist.

- [ ] **Step 3: Add the test script and contracts**

```ts
export type InventoryAction = 'inbound' | 'outbound' | 'stocktake';

export interface ProductCandidate {
  itemId: string;
  name: string;
  sku: string;
  score: number;
  matchType: 'sku' | 'name' | 'alias' | 'regex' | 'similarity';
}

export interface OcrResolution {
  rawText: string;
  normalizedText: string;
  productText: string;
  sku?: string;
  quantity?: number;
  candidates: ProductCandidate[];
  requiresManualSelection: boolean;
}
```

Add `"test": "vitest run"` and `"test:watch": "vitest"` to `package.json`, then install `vitest` as a development dependency.

- [ ] **Step 4: Run the test to verify the contract compiles**

Run: `npm run test -- server/services/ocrResolver.test.ts`

Expected: FAIL only because `resolveOcrText` is still missing.

- [ ] **Step 5: Commit the test foundation**

```bash
git add package.json package-lock.json src/types.ts server/domain/types.ts server/services/ocrResolver.test.ts
git commit -m "test: add inventory domain contracts"
```

### Task 2: Implement OCR normalization and fuzzy product matching

**Files:**
- Create: `server/services/ocrResolver.ts`
- Create: `server/services/productMatcher.ts`
- Modify: `server/services/ocrResolver.test.ts`
- Create: `server/services/productMatcher.test.ts`

**Interfaces:**
- Consumes: `InventoryAction`, `OcrResolution`, and `ProductCandidate` from `server/domain/types.ts`.
- Produces `resolveOcrText(rawText: string): OcrResolution` and `rankProducts(query, products): ProductCandidate[]`.

- [ ] **Step 1: Write failing ranking tests**

```ts
it('ranks an alias above a similarity-only result', () => {
  const ranked = rankProducts('康师傅冰红茶', [
    { id: 'a', sku: 'TEA-1', name: '康师傅冰红茶500ml', aliases: ['康師傅冰红荼'] },
    { id: 'b', sku: 'TEA-2', name: '统一冰红茶500ml', aliases: [] },
  ]);
  expect(ranked[0]).toMatchObject({ itemId: 'a', matchType: 'alias' });
  expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
});

it('treats metacharacters as literal search text', () => {
  expect(escapeRegex('milk(1L)')).toBe('milk\\(1L\\)');
});
```

- [ ] **Step 2: Run the tests to verify failure**

Run: `npm run test -- server/services/ocrResolver.test.ts server/services/productMatcher.test.ts`

Expected: FAIL because `rankProducts` and `escapeRegex` do not exist.

- [ ] **Step 3: Implement deterministic normalization and ranking**

```ts
const OCR_SUBSTITUTIONS: ReadonlyArray<[RegExp, string]> = [
  [/荼/g, '茶'],
  [/Ｏ/g, '0'],
  [/Ｉ/g, '1'],
];

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function similarity(left: string, right: string): number {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let diagonal = previous[0];
    previous[0] = leftIndex;
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const above = previous[rightIndex];
      previous[rightIndex] = Math.min(
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + 1,
        diagonal + Number(left[leftIndex - 1] !== right[rightIndex - 1]),
      );
      diagonal = above;
    }
  }
  return Math.round((1 - previous[right.length] / Math.max(left.length, right.length, 1)) * 100);
}
```

Extract quantities from `数量:12`, `x12`, `12箱`, and a terminal standalone integer. Parse SKU labels before product text. Return no quantity rather than guessing when multiple different quantities are present.

- [ ] **Step 4: Run focused and full tests**

Run: `npm run test -- server/services/ocrResolver.test.ts server/services/productMatcher.test.ts`

Expected: PASS.

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 5: Commit OCR resolution**

```bash
git add server/services/ocrResolver.ts server/services/productMatcher.ts server/services/ocrResolver.test.ts server/services/productMatcher.test.ts
git commit -m "feat: resolve OCR text with fuzzy product matching"
```

### Task 3: Add aliases, transactional adjustments, and BFF endpoints

**Files:**
- Modify: `supabase_schema.sql`
- Create: `server/services/inventoryService.ts`
- Create: `server/services/inventoryService.test.ts`
- Modify: `server/index.ts`

**Interfaces:**
- Consumes: `OcrResolution`, `InventoryAction`, and matcher functions.
- Produces `resolve`, `search`, CRUD, and `adjust` HTTP endpoints.

- [ ] **Step 1: Write failing inventory service tests**

```ts
it('rejects an outbound adjustment larger than available stock', async () => {
  const repository = fakeRepository({ quantity: 3 });
  await expect(adjustInventory(repository, {
    itemId: 'item-1', action: 'outbound', quantity: 4, rawText: '水 4', matchConfidence: 99,
  })).rejects.toThrow('INSUFFICIENT_STOCK');
});

it('sets the exact quantity for stocktake and records an audit row', async () => {
  const repository = fakeRepository({ quantity: 3 });
  const result = await adjustInventory(repository, {
    itemId: 'item-1', action: 'stocktake', quantity: 8, rawText: '水 8', matchConfidence: 99,
  });
  expect(result.item.quantity).toBe(8);
  expect(repository.auditRows[0]).toMatchObject({ beforeQuantity: 3, afterQuantity: 8 });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test -- server/services/inventoryService.test.ts`

Expected: FAIL because `inventoryService` does not exist.

- [ ] **Step 3: Add schema and service implementation**

```sql
create table inventory_aliases (
  id uuid primary key default uuid_generate_v4(),
  inventory_id uuid not null references inventory(id) on delete cascade,
  alias text not null,
  normalized_alias text not null,
  unique (inventory_id, normalized_alias)
);
```

Add an `adjust_inventory` Postgres function that locks the inventory row, computes the action result, raises on a negative result, updates `inventory`, and inserts `audit_logs` before returning the updated item. Have `inventoryService.adjustInventory` call the RPC.

Implement request validation in `server/index.ts` and add handlers with this request contract:

```ts
app.post('/api/ocr/resolve', async (req, res) => {
  const { rawText, action } = req.body;
  if (typeof rawText !== 'string' || !isInventoryAction(action)) {
    return res.status(400).json({ error: 'INVALID_OCR_REQUEST' });
  }
  return res.json(await inventoryService.resolve(rawText, action));
});

app.get('/api/inventory', async (req, res) => {
  const query = typeof req.query.query === 'string' ? req.query.query : '';
  const status = typeof req.query.status === 'string' ? req.query.status : 'all';
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  return res.json(await inventoryService.search({ query, status, limit }));
});

app.patch('/api/inventory/:id', async (req, res) => {
  const product = parseProductPatch(req.body);
  if (!product) return res.status(400).json({ error: 'INVALID_PRODUCT' });
  return res.json(await inventoryService.updateProduct(req.params.id, product));
});

app.post('/api/inventory/adjust', async (req, res) => {
  const adjustment = parseAdjustment(req.body);
  if (!adjustment) return res.status(400).json({ error: 'INVALID_ADJUSTMENT' });
  try {
    return res.json(await inventoryService.adjustInventory(adjustment));
  } catch (error) {
    if (error instanceof InventoryError && error.code === 'INSUFFICIENT_STOCK') {
      return res.status(409).json({ error: error.code });
    }
    throw error;
  }
});
```

Return 400 for malformed input, 409 for insufficient stock, and 500 only for unexpected persistence errors.

- [ ] **Step 4: Run service tests and static checks**

Run: `npm run test -- server/services/inventoryService.test.ts`

Expected: PASS.

Run: `npm run lint && npm run build`

Expected: PASS.

- [ ] **Step 5: Commit BFF inventory operations**

```bash
git add supabase_schema.sql server/index.ts server/services/inventoryService.ts server/services/inventoryService.test.ts
git commit -m "feat: add transactional OCR inventory APIs"
```

### Task 4: Connect scanner, resolution, and verification

**Files:**
- Create: `src/lib/api.ts`
- Create: `src/components/scan/ScanActionControl.tsx`
- Create: `src/components/scan/ScanResultRail.tsx`
- Create: `src/components/scan/VerificationList.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/Views.tsx`
- Modify: `src/types.ts`
- Create: `src/lib/api.test.ts`

**Interfaces:**
- Consumes: `POST /api/ocr/resolve` and `POST /api/inventory/adjust`.
- Produces `resolveOcr`, `adjustInventory`, and a typed scan-session object passed between scanner and verification views.

- [ ] **Step 1: Write failing API-client tests**

```ts
it('sends raw OCR text and action to the resolve endpoint', async () => {
  global.fetch = vi.fn().mockResolvedValue(jsonResponse({ candidates: [] }));
  await resolveOcr({ rawText: '矿泉水 数量:2', action: 'inbound' });
  expect(fetch).toHaveBeenCalledWith('/api/ocr/resolve', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ rawText: '矿泉水 数量:2', action: 'inbound' }),
  }));
});
```

- [ ] **Step 2: Run the API test to verify failure**

Run: `npm run test -- src/lib/api.test.ts`

Expected: FAIL because `src/lib/api.ts` does not exist.

- [ ] **Step 3: Implement the scan session and UI components**

```ts
type ScanSession = {
  action: InventoryAction;
  rawText: string;
  resolutions: OcrResolution[];
};
```

Keep Tesseract in the existing dynamic import. After recognition, call
`resolveOcr`, append the resolution to `ScanSession`, and render it in
`ScanResultRail`. `ScanActionControl` uses a three-option segmented control.
`VerificationList` keeps quantity and selected candidate editable, marks
low-confidence items for manual selection, and calls `adjustInventory` only on
explicit confirmation. Use an `AbortController` for view-scoped list fetches
and preserve selection state after an adjustment failure.

- [ ] **Step 4: Run tests, lint, and build**

Run: `npm run test -- src/lib/api.test.ts`

Expected: PASS.

Run: `npm run lint && npm run build`

Expected: PASS.

- [ ] **Step 5: Commit scan workflow**

```bash
git add src/App.tsx src/types.ts src/lib/api.ts src/lib/api.test.ts src/components/scan src/components/Views.tsx
git commit -m "feat: connect OCR scan verification workflow"
```

### Task 5: Build inventory CRUD and server-ranked search UI

**Files:**
- Create: `src/components/inventory/InventoryTable.tsx`
- Create: `src/components/inventory/ProductDialog.tsx`
- Modify: `src/components/Views.tsx`
- Modify: `src/components/Sidebar.tsx`
- Modify: `src/components/BottomNav.tsx`
- Modify: `src/App.tsx`
- Create: `src/components/inventory/InventoryTable.test.tsx`

**Interfaces:**
- Consumes: `GET /api/inventory`, product CRUD endpoints, and `InventoryItem`.
- Produces a dedicated `inventory` view reachable from desktop and mobile navigation.

- [ ] **Step 1: Write the failing table test**

```tsx
it('debounces a product query and renders server-ranked results', async () => {
  render(<InventoryTable loadItems={loadItems} />);
  await userEvent.type(screen.getByRole('searchbox'), '冰红荼');
  await waitFor(() => expect(loadItems).toHaveBeenCalledWith({ query: '冰红荼', status: 'all' }));
  expect(await screen.findByText('康师傅冰红茶500ml')).toBeVisible();
});
```

- [ ] **Step 2: Run the table test to verify failure**

Run: `npm run test -- src/components/inventory/InventoryTable.test.tsx`

Expected: FAIL because the component and React DOM test dependencies do not exist.

- [ ] **Step 3: Implement inventory screen and route it**

Install `@testing-library/react`, `@testing-library/user-event`, and `jsdom` as development dependencies. Add `inventory` to `ViewType`, make it the desktop sidebar's inventory destination, and keep the mobile label short.

`InventoryTable` contains a search field, status filter, dense table, and icon-only add button with an accessible label and tooltip. Debounce query changes by 250 ms, use a stable `AbortController` to cancel stale requests, and show rows returned by the BFF order. `ProductDialog` validates SKU, name, non-negative quantity, unit, and location before invoking create or update. Deletion requires a confirmation dialog and reports the BFF result.

- [ ] **Step 4: Run component tests and full verification**

Run: `npm run test -- src/components/inventory/InventoryTable.test.tsx`

Expected: PASS.

Run: `npm run lint && npm run build`

Expected: PASS.

Run: `npm run dev`

Expected: Vite serves the responsive scanner and inventory views; manually verify the three-action scan flow, low-confidence assignment, CRUD, fuzzy search, and insufficient-stock response.

- [ ] **Step 5: Commit inventory management UI**

```bash
git add src/App.tsx src/components/Views.tsx src/components/Sidebar.tsx src/components/BottomNav.tsx src/components/inventory package.json package-lock.json
git commit -m "feat: add searchable inventory management UI"
```

## Plan Self-Review

Spec coverage: Task 2 covers OCR cleaning, quantity extraction, and safe similarity search; Task 3 covers aliases, BFF routes, atomic adjustments, CRUD, and audit records; Task 4 covers camera OCR, result review, action selection, low-confidence correction, and client request behavior; Task 5 covers inventory management and server-ranked search. The visual system and motion constraints are implemented in Tasks 4 and 5.

Placeholder scan: no deferred implementation markers or vague error-handling instructions remain. Each task defines its contracts, tests, commands, and commit contents.

Type consistency: `InventoryAction`, `OcrResolution`, `ProductCandidate`, `resolveOcr`, and `adjustInventory` are introduced before later tasks consume them.
