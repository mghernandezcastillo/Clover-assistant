# Firestore Security Specification — Clover CCV Live

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `/users/{userId}` document and every `/users/{userId}/customScripts/{scriptId}` document belongs exclusively to `userId == request.auth.uid`, with `ownerId == request.auth.uid` enforced on every read, list, create, update, and delete.
2. **Master Gate Relational Integrity**: A `CustomScript` document inside `/users/{userId}/customScripts/{scriptId}` cannot be read, listed, created, updated, or deleted unless its parent `/users/{userId}` document exists and has `ownerId == request.auth.uid`.
3. **Verified Identity**: All writes (`create`, `update`, `delete`) require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` (plus `nodeId` and `scriptLang` on `CustomScript`) are immutable after creation; `createdAt` must equal `request.time` on create and `updatedAt` must equal `request.time` on create and update.
5. **Bounded Schema & Anti-Shadow-Field**: Exact `hasAll` + `hasOnly` key allowlists on create, strict `affectedKeys().hasOnly(...)` on update, and `.size()` caps on every string field and document ID (`<= 128`, regex `^[a-zA-Z0-9_\-]+$`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Read/Write**: Read or write `/users/alice` with `request.auth == null`.
2. **Cross-User PII Read**: Authenticated user `bob` attempts `get` on `/users/alice`.
3. **Collection Enumeration**: Authenticated user `alice` attempts `list` on `/users`.
4. **Shadow Field Injection (UserSettings)**: `alice` creates or updates `/users/alice` with extra ghost field `isAdmin: true`.
5. **Identity Spoofing**: `alice` creates `/users/alice` with `ownerId: "bob"`.
6. **Unverified Email Write**: `alice` with `email_verified: false` attempts to create `/users/alice`.
7. **Timestamp Forgery**: `alice` creates `/users/alice` with client-forged `createdAt` (`!= request.time`).
8. **Immutable Field Tampering**: `alice` updates `/users/alice` attempting to alter `ownerId` or `createdAt`.
9. **Resource Exhaustion / Value Poisoning**: `alice` updates `/users/alice` with a 10,000-character `agentName` (`> 80`) or invalid `lang: "fr"`.
10. **Path Variable ID Poisoning**: `alice` creates `/users/alice/customScripts/bad:key$with!chars` (fails `^[a-zA-Z0-9_\-]+$`).
11. **Orphaned Subcollection Write**: `alice` creates `/users/alice/customScripts/n1-entry__en` when parent `/users/alice` does not exist.
12. **Subcollection Schema/Key Tampering**: `alice` updates `/users/alice/customScripts/n1-entry__en` attempting to change `nodeId`, inject ghost field `role: "admin"`, or store `text` exceeding `8000` characters.
