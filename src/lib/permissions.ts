import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

// Add your own resources/actions here and check them with auth.api.userHasPermission
const statement = {
  ...defaultStatements,
  content: ["read"],
  staffArea: ["access"],
} as const;

export const ac = createAccessControl(statement);

// "user" is the default role: signed in, but NO Member/Staff privileges.
export const user = ac.newRole({});
export const member = ac.newRole({ content: ["read"] });
export const staff = ac.newRole({ content: ["read"], staffArea: ["access"] });
export const admin = ac.newRole({
  ...adminAc.statements,
  content: ["read"],
  staffArea: ["access"],
});

export const roles = { user, member, staff, admin };
