# Synexus Subscription Service

Next.js control plane for PANDAS ERP activation, independent business licenses,
annual support, plan changes, manual payments, and audit history.

## Portal

The public homepage explains PANDAS ERP, plan capabilities, activation, support,
and cloud backups. It reads only public catalog fields; plan prices are available
only inside the authenticated workspace. If catalog loading fails, the rest of
the homepage stays available with a clear plan-information message.

Administrator sign-in is at `/admin/login`; `/admin` opens the overview. The
sidebar links to client businesses, the plan catalog, and the service guide.
Register clients at `/admin/clients/new`. Each client has a dedicated page with
Overview, Agreement, Payments, Installation, Backups (owners only), and History
tabs. Business search covers the name, city, and internal reference, with filters
for plan, agreement status, and support coverage.

Viewers can inspect records. Operators can register businesses and manage
agreements, plans, payments, and activation codes. Owners additionally manage
transfers, deletion, and backup destinations and credential reveals. Existing
API authorization and licensing behavior are unchanged. Historical checkout
links explain that online checkout is disabled and do not disclose order prices.

The UI bundles Manrope locally under the SIL Open Font License; attribution is
included in `src/app/fonts/manrope-LICENSE.txt`.

## Setup

1. Copy `.env.example` to `.env.local`. Configure MongoDB Atlas or a replica set;
   production requires `MONGODB_TRANSACTIONS=true`.
2. Generate an Ed25519 key pair and configure `ENTITLEMENT_PRIVATE_KEY` and
   `ENTITLEMENT_PUBLIC_KEY`. Copy **only the public key** to each ERP as
   `SUBSCRIPTION_SIGNING_PUBLIC_KEY`.
3. Run `npm ci`, then `npm run bootstrap-admin -- admin@example.com YOUR_PASSWORD`.
   Enroll the printed TOTP secret in your authenticator. Use a unique password of
   at least 12 characters.
4. Deploy with `APP_URL=https://service.pandas.com.pk`. Sign in at `/admin`.
   Review the plan catalog, register the business/owner, explicitly select its
   support-expiry policy, and copy its activation code. Empty databases receive
   Essential/Premium/Enterprise defaults; existing catalog entries are preserved.
5. Existing agreements require explicit review before v2 enrollment. Existing
   activated agreements use Transfer with their restored local database.

Installation includes the first support year, starting at completed activation.
Annual support expiry and ERP access are separate. Every business requires a
successful verification every 30 days. At the next successful ERP verification, downgrades automatically retain the owner and oldest active staff within the target quota and deactivate newer excess staff, preserving their history.
Manual payment records use idempotency IDs; renewal does not remove suspension.
Client rows provide direct Change plan and owner-only Delete actions. Deletion
requires the exact business name and a reason, revokes installation access and
unused activation codes, and retains payment and audit history.
Online checkout and EasyPaisa callbacks are disabled (HTTP 410).

Premium includes weekly cloud backups; Enterprise includes daily backups. Owners
configure each client's Atlas SRV connection and database in Manage. Multiple clients can share a cluster, with a unique database name per client on that cluster (case-insensitive).
Connections are encrypted. Synexus owners can explicitly reveal the saved URI
and database in Manage; each view is audited. That business's authenticated
installation can retrieve its destination. See `../docs/cloud-backups.md` for deployment and
recovery instructions.

The ERP shows a daily/weekly backup reminder only when its assigned destination
is configured and enabled, and the backup is due. The authenticated installation
can send `{ "statusOnly": true }` to `/api/v1/installations/backup` to read only
availability flags. Browser status responses never include the connection URI.

`npm test` runs unit tests. `node ../scripts/test-synexus.mjs` from this directory
runs transactional cloud and ERP integration tests using a disposable replica set.
`npm run build` validates the production Next.js application.

The health probe is `GET /api/v1/health`. The optional reconciliation endpoint can
expire historical online orders; new agreements use manual payment records.
See the parent project's `docs/synexus-subscriptions.md` for deployment, migration,
backups, recovery and the pilot rollout checklist. No remote software installer is
included.
