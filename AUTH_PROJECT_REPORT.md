# Authentication App — Routes and Use Cases

## Frontend routes

| Page/action               | URL                     |
| ------------------------- | ----------------------- |
| Sign in                   | `/auth/login`           |
| Register                  | `/auth/register`        |
| Verify email              | `/auth/verify-email`    |
| Request password reset    | `/auth/forgot-password` |
| Reset password            | `/auth/reset-password`  |
| Account                   | `/account`              |
| Change signed-in password | `/account/password`     |

`/` and `/auth` redirect to `/auth/login`. Email is carried between verification and reset pages in the query string.

## Use cases

1. **Register and verify:** submit name/email/password, then verify the email using the OTP.
2. **Sign in:** NextAuth validates credentials, persists a revocable session, and opens `/account`.
3. **Sign out:** revoke the current NextAuth session, clear its cookie, then return to sign-in.
4. **Change password:** require the current session and password; update the hash, revoke every active session, and require a new sign-in.
5. **Recover password:** request an OTP, set a new password, revoke every active session, then sign in again.
6. **Check service:** the shared auth/account shell reads `GET /api/health` and displays the service status.

## Code structure

- `src/app/auth/` and `src/app/account/` define page URLs; each page delegates to a shared auth or account component.
- `src/components/auth/` contains the shared form flow, account panel, visual frame, and service status.
- `src/auth.js` configures NextAuth credentials, persisted-session validation, and revocation.
- `src/lib/auth-api.js` contains the browser API client.
- `src/lib/mailer.js` creates the SMTP transport; `src/services/email.service.js` formats OTP emails.
- `src/services/otp.service.js` stores, emails, expires, and verifies email and reset codes.
- Existing API route handlers remain under `src/app/api/`; controller, service, middleware, and utility layers remain under their respective `src/` folders.

## NextAuth migration implementation report

### Method used

Authentication uses **NextAuth Credentials with the JWT session strategy**, plus a Prisma `Session` record for server-side revocation. This is not a NextAuth database-session adapter: NextAuth maintains its signed/encrypted cookie, while the application's `Session` collection records whether that login is still active.

### Authentication and revocation flow

1. The login form calls NextAuth's `signIn("credentials")` through `src/lib/auth-api.js`; the old manual login endpoint and custom JWT-cookie utilities are removed.
2. The Credentials provider validates input with the shared Zod login schema, loads the user through Prisma, compares the password with bcrypt, and rejects unverified accounts.
3. On successful sign-in, the JWT callback creates a Prisma session and stores its session ID and user ID in the Auth.js token. The configured session lifetime is seven days.
4. On subsequent session checks, the JWT callback verifies that the Prisma session exists, belongs to that user, is unexpired, and has not been revoked. Invalid sessions are rejected.
5. `POST /api/auth/logout` obtains the current token, revokes that session, and calls Auth.js `signOut` to clear the cookie. The Auth.js `signOut` event also revokes sessions when sign-out uses the built-in NextAuth handler.
6. Password reset and password update continue to revoke all active Prisma sessions; protected handlers now resolve the current user through `auth()`.
7. The dashboard reads `auth()` within a React Suspense boundary so request-time authentication can stream under the project's Next.js Cache Components configuration.

### Validation

- ESLint completed without errors; the full-project lint reports existing warnings in generated Prisma files.
- `npx next build` completed successfully.
- A production-server smoke test of `POST /api/auth/logout` without a session returned HTTP 200. An authenticated database-backed login/logout was not exercised.
- `npm run build` could not complete its Prisma generation step on Windows: Prisma reported `EPERM` while renaming its temporary query-engine DLL. Running the Next.js build directly succeeded with the existing generated client.

## Notes

OTP email delivery uses `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and optional `SMTP_FROM`. Local secrets stay in the ignored `.env`; `.env.example` is a blank template. OTP email flows run in production when valid SMTP settings are supplied. No live SMTP message was sent during implementation.
