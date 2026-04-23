# Security Specification - Le Salon de Molière

## Data Invariants
1. A creative work must have a valid title and content.
2. Only the author can edit or delete their work.
3. A comment must be linked to an existing work.
4. User profiles are readable by everyone but only editable by the owner.
5. Document IDs must be alphanumeric and reasonably sized.

## The Dirty Dozen Payloads (Rejection Tests)
1. Creating a work with a 2MB content string (Size limit).
2. Updating someone else's work (Identity).
3. Changing the `authorId` on an existing work (Immutability).
4. Creating a comment with a non-existent `workId` (Relational).
5. Injecting a script tag into `displayName` (Validation).
6. Setting `likes` to 999999 manually (Integrity).
7. Creating a work as an unverified user (Auth).
8. Reading another user's draft (if stored in Firestore - though we use localStorage for drafts).
9. Updating `createdAt` timestamp (Immutability).
10. Creating a work with an invalid `type` (Enum).
11. Large batch of writes to exhaust quota (Resource poisoning).
12. Deleting the entire `works` collection (Permission).

## Firestore Security Strategy
- We will use `isValidWork(data)` for all writes.
- `allow list` will enforce `isPublic == true`.
- `likes` will be managed via a sub-collection for better security than a simple field if we wanted fine-grained, but we will start with field validation.
