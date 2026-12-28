# Security and deployment scope

The public `studio/` demonstration remains browser-only and credential-free.

## Historical application migration

The client now uses Vite instead of Create React App, React Router 7, and patched locked dependencies. Use Node 22.12 or later. Run `npm ci`, `npm test`, and `npm run build` in `client/`; `npm start` serves local development on port 5500. Source JSX now uses `.jsx` extensions. Set only the public `VITE_GOOGLE_CLIENT_ID` in the client; all private credentials belong on the server.

In `server/`, run `npm ci`, `npm test`, then configure the variables documented in `.env.example` and run `npm start`. The server binds to loopback. Deploy behind an HTTPS reverse proxy with appropriate network limits; serve the client build and proxy API routes to the backend. MongoDB integration tests start an ephemeral local MongoDB and do not touch deployment databases. The first test run downloads a MongoDB binary.

Google sign-in verifies ID tokens server-side and identifies accounts by Google's subject identifier. It does not automatically link an existing account by email. Existing accounts require an authenticated, administrator-supervised linking/recovery process. Old local accounts have no `credentialsVersion: 1` and cannot sign in until their identity is verified and their password reset to a unique password; never simply bulk-set this flag. This intentionally blocks accounts created through the old shared-password Google flow.

JWT verification enforces issuer, audience, algorithm, expiry, and membership in the user's active-token list. Logout awaits persisted token removal. Responses exclude password hashes and other session tokens. Resume analysis requires authentication, bounded uploads, provider configuration, and rate limits. No uploaded resume is saved to disk. Provider errors and private documents are not logged. The legacy job-provider integration remains disabled.

The old PDF-import component had no implementation; its route now explains that limitation. PDF portfolio export uses structured text and local PNG/JPEG data only, without interpolating user HTML or fetching remote media.

## Deployment limits

Tests and zero known dependency advisories are not a security certification. Database backups, TLS, monitoring, retention, account recovery, load tests, and a distributed rate-limit store for multiple instances still require deployment configuration. Cloud provider calls were not made. The public Studio is unaffected by these requirements.

## Exposed credentials and historical data

Previously committed Google Cloud keys, OAuth secrets, application signing/session secrets, and job-provider credentials must be invalidated at their providers. Current-tree removal does not erase Git history or revoke credentials. Uploaded resumes were removed from the current source tree and are now ignored. Coordinate any history rewrite separately with collaborators; rotation comes first.

See the local credential-rotation guide supplied with this change. No replacement secret should be committed, pasted in a PR, or built into browser assets.
