# Auth service (Better Auth + Next.js + shadcn/ui)

Email/password, TOTP MFA, GitHub + Discord, Better Auth admin access, separately managed
membership, and Discord Linked Roles sync. Discord staff status is inferred from Better Auth
admin access.

Signed-in users manage their profile at `/dashboard` and sign-in methods at
`/dashboard/security`. Admins use `/admin` for account metrics and `/admin/users`
to edit names, email addresses, and access levels. TOTP setup currently requires a
password-backed account; social-only accounts cannot enable it with the current auth configuration.
Email changes require verification. During development, the verification link is written to the
server log; configure a real email provider before enabling email changes in production.

## Local setup
```bash
npm install
cp .env.example .env              # fill in values
docker run -d -p 5432:5432 -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app -e POSTGRES_DB=app postgres:17-alpine
npm run dev
```
The shadcn theme and UI components are included in the repository; do not run `shadcn init`,
which would replace the app's theme stylesheet.
Tables are created automatically on startup (`src/instrumentation.ts`).

## OAuth apps
- **GitHub** -> Settings > Developer settings > OAuth Apps. Callback: `{BETTER_AUTH_URL}/api/auth/callback/github`
- **Discord** -> Developer Portal > your app > OAuth2. Redirect: `{BETTER_AUTH_URL}/api/auth/callback/discord`
  - Copy Client ID / Secret; on the **Bot** tab, reset and copy the bot token.
  - General Information > **Linked Roles Verification URL**: `{BETTER_AUTH_URL}/login`

## Discord Linked Roles
1. Deploy once so the app registers the `is_member` / `is_staff` metadata.
2. In your Discord server: Server Settings > Roles > create "Member" / "Staff" > Links tab >
   add requirement: your app > "Member" (or "Staff") **equals** true. Membership is managed
   separately in the admin user directory; the Staff requirement follows admin access.
3. Users must connect Discord (sign in with it, or "Connect" on /dashboard/security).
   Admin access or membership changes are pushed to Discord immediately.

## Coolify
New resource > Docker Compose > point at this repo. Set `ADMIN_EMAILS`, GitHub/Discord keys and
`DISCORD_BOT_TOKEN` in the environment. Coolify generates the domain, DB password and auth secret
from the `SERVICE_*` variables. Register using an `ADMIN_EMAILS` address first, then remove it.
