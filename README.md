# Account system

This pnpm workspace contains:

- `apps/account-service`: Better Auth login, registration, profile and security pages; owns PostgreSQL and exposes a scoped OAuth-protected admin API.
- `apps/admin-centre`: separate admin dashboard. It authenticates to account-service with OIDC authorization code + PKCE (`openid-client`) and calls account APIs through server routes. It has no database dependency.
- `packages/ui`: shared shadcn components and Tailwind theme.

## Local development

Install pnpm 12 and dependencies:

```powershell
pnpm install
Copy-Item apps\account-service\.env.example apps\account-service\.env.local
Copy-Item apps\admin-centre\.env.example apps\admin-centre\.env.local
```

Set `BETTER_AUTH_SECRET`, `DATABASE_URL`, and `ADMIN_SESSION_SECRET` in the local environment files. Start PostgreSQL, then start each app in its own terminal:

```powershell
pnpm dev:account
pnpm dev:admin
```

The account service is at `http://localhost:3000`; the admin centre is at `http://localhost:3001`. Workspace commands include `pnpm build` and `pnpm lint`.

The account service creates Better Auth tables on startup (`apps/account-service/src/instrumentation.ts`). Register an account using an email in `ADMIN_EMAILS` to bootstrap the first administrator.

## Connect the admin centre to Better Auth

The admin centre is an OAuth/OIDC client, not a database client. The account service exposes the `@better-auth/oauth-provider` issuer and protects its admin API with short-lived access tokens and `admin:read` / `admin:write` scopes. It re-checks administrator status in the account database for every admin API request.

1. Sign in to account-service as an administrator.
2. From the account-service origin, create an OAuth client by sending its registration details:

   ```js
   const response = await fetch("/api/admin/oauth-client", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify({
       client_name: "Account System Admin Centre",
       redirect_uris: ["https://admin.example.com/api/auth/callback"],
       scope: "openid profile email offline_access admin:read admin:write",
       resources: ["https://accounts.example.com"],
     }),
   });
   console.log(await response.json());
   ```

   Set the redirect URI and resource to the URLs used by your deployment. `application_type` defaults to `web` and `token_endpoint_auth_method` defaults to `client_secret_basic`; both can be supplied when needed. Save the returned `clientId` and `clientSecret` securely; the secret is returned only once.
3. For the admin centre, set the returned `clientId` and `clientSecret` as `ADMIN_OAUTH_CLIENT_ID` and `ADMIN_OAUTH_CLIENT_SECRET` in its environment.
4. Open the admin centre and sign in with an account that has administrator access.

`ADMIN_SESSION_SECRET` must be a random value of at least 32 characters. The admin centre encrypts its OAuth tokens in an HttpOnly, SameSite=Lax cookie. Set `ACCOUNT_SERVICE_URL` to an address reachable by the admin-centre server. `BETTER_AUTH_ISSUER` and `BETTER_AUTH_RESOURCE` must match the issuer and resource configured by account-service.

## Docker Compose

Each app keeps its Compose file and environment template in its own directory. Run Compose from the app directory so its local `.env` is picked up; the account-service stack includes its PostgreSQL database:

```powershell
Copy-Item apps\account-service\.env.example apps\account-service\.env
# Set the account/admin public URLs, auth/database secrets, and ADMIN_EMAILS in the account-service .env.
Push-Location apps\account-service
docker compose up --build -d
Pop-Location
```

After provisioning an OAuth client as described above, configure the admin-centre environment with the returned `ADMIN_OAUTH_CLIENT_ID` and `ADMIN_OAUTH_CLIENT_SECRET`. Set `ACCOUNT_SERVICE_URL` to an address the admin-centre container can reach, then start its independent stack:

```powershell
Copy-Item apps\admin-centre\.env.example apps\admin-centre\.env
# Edit the admin-centre .env with deployment URLs, a session secret, and the provisioned OAuth client credentials.
Push-Location apps\admin-centre
docker compose up --build -d
Pop-Location
```

Use `docker compose down` from the corresponding app directory to stop that stack independently. For deployments, `BETTER_AUTH_URL`, `ADMIN_CENTRE_URL`, and `BETTER_AUTH_ISSUER` must be externally reachable HTTPS URLs. The admin-centre stack does not join the account-service stack's private Docker network, so `ACCOUNT_SERVICE_URL` must be a routable address rather than the Compose-only `account-service` hostname.

The Compose files do not publish fixed host ports. In Coolify, configure each domain through the proxy using the `SERVICE_FQDN_ACCOUNT_SERVICE_3000` and `SERVICE_FQDN_ADMIN_CENTRE_3001` variables; each app's internal port is exposed only to its Docker network.

## Providers

- **GitHub** callback: `${BETTER_AUTH_URL}/api/auth/callback/github`
- **Discord** redirect: `${BETTER_AUTH_URL}/api/auth/callback/discord`
  - Configure the Discord Linked Roles Verification URL as `${BETTER_AUTH_URL}/login`.
  - Set `DISCORD_BOT_TOKEN` so startup can register Linked Roles metadata.

Discord staff status follows Better Auth admin access. Membership is managed from the admin centre. Both role and membership changes are synchronized to Discord when the user has linked a Discord account.

Email changes require verification. During development, the verification link is written to the account-service server log; configure a real email provider before enabling email changes in production. TOTP setup currently requires a password-backed account; social-only accounts cannot enable it with the current auth configuration.
