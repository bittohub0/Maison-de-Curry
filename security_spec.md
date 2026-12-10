# Security Specification — Maison de Curry Firestore Rules

## 1. Data Invariants
1. Public visitors can only read `published == true` documents in `menuCategories`, `menuItems`, `events`, `gallery`, `privateDining`, `approved == true` documents in `testimonials`, and `siteSettings`.
2. Public visitors can NEVER read `admins`, `enquiries` (contains guest PII), or `auditLogs`.
3. Public visitors can ONLY create documents in `enquiries` when `status == 'pending'`, `adminNotes == ''`, `createdAt == request.time`, `updatedAt == request.time`, and strict field sizes/types pass validation.
4. No user can self-register into `/admins/{uid}` (`allow create, update, delete` restricted strictly to verified active admins or bootstrapped super admin `bittomaurya0@gmail.com` with `email_verified == true`).
5. `auditLogs` are append-only (`create` by verified admin with `actorUid == request.auth.uid` and `createdAt == request.time`; `update` and `delete` strictly forbidden).
6. All document IDs in single-document operations must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Self-Privilege Escalation**: Unauthenticated or non-admin user writes `{ uid: auth.uid, role: 'super_admin', active: true }` to `/admins/{uid}`.
2. **Unverified Email Admin Spoof**: Token with `email: 'bittomaurya0@gmail.com'` and `email_verified: false` attempts write to `/menuItems/{id}`.
3. **Ghost Field Shadow Create**: Public user submits `/enquiries/{id}` with extra field `isAdminApproved: true`.
4. **Enquiry Status Tampering on Create**: Public user submits `/enquiries/{id}` with `status: 'resolved'`.
5. **PII Read Scrape**: Unauthenticated or regular signed-in non-admin user calls `get` or `list` on `/enquiries`.
6. **Unpublished Content Leak**: Public user queries `/menuItems` without `where('published', '==', true)` or reads an unpublished dish directly.
7. **Unapproved Testimonial Read**: Public user reads `/testimonials/{id}` where `approved == false`.
8. **ID Poisoning**: Write to `/menuItems/` with 500-character document ID containing invalid characters (`/../`).
9. **Timestamp Spoofing**: Create `/enquiries/{id}` with backdated `createdAt` not equal to `request.time`.
10. **Audit Log Tampering**: Even an admin attempts `update` or `delete` on `/auditLogs/{id}`.
11. **Oversized Denial-of-Wallet String**: Public user submits `/enquiries/{id}` with a 50,000-character `message`.
12. **Unbounded Array**: Admin or attacker writes `dietaryLabels` with 25 items (`> 10` limit) on `/menuItems/{id}`.
