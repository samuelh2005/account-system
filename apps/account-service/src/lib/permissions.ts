import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

// Add your own resources/actions here and check them with auth.api.userHasPermission
const statement = {
  ...defaultStatements,
  content: ["read"],
  staffArea: ["access"],
} as const;

export const ac = createAccessControl(statement);

// "user" is the default Better Auth role; membership is managed separately.
export const user = ac.newRole({});
export const admin = ac.newRole({
  ...adminAc.statements,
  content: ["read"],
  staffArea: ["access"],
});

export const roles = { user, admin };
