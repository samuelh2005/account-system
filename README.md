# Auth service (Better Auth + Next.js + shadcn/ui)

Email/password, TOTP MFA, GitHub + Discord, admin-assigned `staff` / `member` roles,
and Discord Linked Roles sync.

## Local setup
```bash
npm install
npx shadcn@latest init            # accept defaults (writes globals.css, lib/utils.ts)
npx shadcn@latest add button card input label badge table select sonner
cp .env.example .env              # fill in values
docker run -d -p 5432:5432 -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app -e POSTGRES_DB=app postgres:17-alpine
npm run dev
```
Tables are created automatically on startup (`src/instrumentation.ts`).

## OAuth apps
- **GitHub** -> Settings > Developer settings > OAuth Apps. Callback: `{BETTER_AUTH_URL}/api/auth/callback/github`
- **Discord** -> Developer Portal > your app > OAuth2. Redirect: `{BETTER_AUTH_URL}/api/auth/callback/discord`
  - Copy Client ID / Secret; on the **Bot** tab, reset and copy the bot token.
  - General Information > **Linked Roles Verification URL**: `{BETTER_AUTH_URL}/login`

## Discord Linked Roles
1. Deploy once so the app registers the `is_member` / `is_staff` metadata.
2. In your Discord server: Server Settings > Roles > create "Member" / "Staff" > Links tab >
   add requirement: your app > "Member" (or "Staff") **equals** true.
3. Users must connect Discord (sign in with it, or "Connect" on /dashboard/security).
   Role changes made by an admin are pushed to Discord immediately.

## Coolify
New resource > Docker Compose > point at this repo. Set `ADMIN_EMAILS`, GitHub/Discord keys and
`DISCORD_BOT_TOKEN` in the environment. Coolify generates the domain, DB password and auth secret
from the `SERVICE_*` variables. Register using an `ADMIN_EMAILS` address first, then remove it.
