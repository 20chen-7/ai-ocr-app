# Current Application Map

## Confirmed target flow

```text
Login
  -> Audit logs (desktop landing view)
  -> Scanner
      -> OCR capture in browser
      -> BFF resolve: normalize, parse, fuzzy-match
      -> Verification
          -> Manual assignment (when confidence is low)
          -> Confirm and sync inventory + audit log
          -> Inventory history
```

## Current view nodes

| View ID | Component | Current role | Main transitions |
| --- | --- | --- | --- |
| `login` | `LoginView` | Authentication entry | login -> `audit-logs` |
| `audit-logs` | `InventoryLogView` | Desktop audit dashboard | history filters -> `history` |
| `scanner` | `ScannerView` | Camera/manual OCR capture | verify -> `verification` |
| `verification` | `ScanVerificationView` | Review OCR matches | manual -> `manual-assign`; sync -> `history`; discard -> `scanner` |
| `manual-assign` | `ManualAssignView` | Resolve low-confidence match | assign/back -> `verification` |
| `history` | `HistoryLogsView` | Inventory management/history | detail -> `mod-detail`; audit -> `audit-logs` |
| `mod-detail` | `ModificationDetailView` | Inventory change details | back -> `history` |
| `users` | `UserManagementView` | User CRUD | sidebar/mobile navigation |
| `profile` | `ProfileView` | Profile and logout | logout -> `login` |

## Navigation currently rendered

- Desktop sidebar: `history`, `users`, `profile`.
- Mobile bottom navigation: `scanner`, `history`, `users`, `profile`.
- `audit-logs` is reached immediately after local login and from the inventory
  history view.

## Current implementation status

- Camera capture and browser-side Tesseract OCR exist in `ScannerView` and
  `src/lib/ocr.ts`.
- OCR parsing currently only guesses a first-line product name and SKU.
- The BFF exposes basic CRUD endpoints for profiles, inventory, and audit logs.
- The BFF does not yet normalize OCR text, fuzzy-match product aliases, perform
  atomic stock adjustments, or provide server-side inventory search.
- Several verification, manual-assignment, and history datasets are still UI
  mock data and must be replaced with BFF responses.

## Next implementation slice

1. Add BFF OCR normalization and match-resolution service.
2. Add inventory adjustment and server-side fuzzy-search endpoints.
3. Extend the schema for aliases and transaction/audit metadata.
4. Wire scanner, verification, manual assignment, and inventory management to
   those endpoints.
5. Add tests and run TypeScript/build verification.
