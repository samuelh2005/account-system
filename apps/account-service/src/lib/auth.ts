import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, jwt, twoFactor } from "better-auth/plugins";
import { oauthProvider } from "@better-auth/oauth-provider";
import { pool } from "./db";
import { ac, roles } from "./permissions";
import { syncDiscordRoles } from "./discord";
import { sendVerificationEmailStub } from "./email-stub";

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "My Service";
const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
const accountResource = process.env.BETTER_AUTH_RESOURCE ?? process.env.BETTER_AUTH_URL!;

export const auth = betterAuth({
  appName,
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  disabledPaths: ["/token"],

  emailAndPassword: { enabled: true, minPasswordLength: 10 },

  emailVerification: {
    sendOnSignUp: false,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmailStub({
        to: user.email,
        url,
        purpose: "verify email address",
      });
    },
  },

  user: {
    additionalFields: {
      isMember: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: async ({ user, url }) => {
        await sendVerificationEmailStub({
          to: user.email,
          url,
          purpose: "confirm email change",
        });
      },
    },
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID ?? "",
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
      // added on top of the default identify + email scopes
      scope: ["role_connections.write"],
    },
  },

  account: {
    accountLinking: { enabled: true, trustedProviders: ["github", "discord"] },
  },

  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    oauthProvider({
      loginPage: "/login",
      consentPage: "/consent",
      scopes: ["openid", "profile", "email", "offline_access", "admin:read", "admin:write"],
      resources: [{
        identifier: accountResource,
        allowedScopes: ["openid", "profile", "email", "offline_access", "admin:read", "admin:write"],
        accessTokenTtl: 600,
      }],
    }),
    admin({
      ac,
      roles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    twoFactor({ issuer: appName }),
    nextCookies(), // keep last
  ],

  databaseHooks: {
    user: {
      create: {
        // Bootstrap: first listed email to sign up becomes admin, only while no admin exists.
        before: async (u) => {
          if (!adminEmails.includes(u.email.toLowerCase())) return;
          const { rowCount } = await pool.query(`select 1 from "user" where role = 'admin' limit 1`);
          if (rowCount === 0) return { data: { ...u, role: "admin" } };
        },
      },
    },
    account: {
      create: {
        // Discord just got linked -> publish the current role to Discord
        after: async (account) => {
          if (account.providerId === "discord") await syncDiscordRoles(account.userId);
        },
      },
    },
  },

  hooks: {
    // Keep Discord Linked Roles in sync when an admin changes a user's role.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/admin/set-role") {
        const userId = (ctx.body as { userId?: string } | undefined)?.userId;
        if (userId) await syncDiscordRoles(userId);
      }
    }),
  },
});

export type Session = typeof auth.$Infer.Session;
