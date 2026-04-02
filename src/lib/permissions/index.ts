import type { AppRole } from "@/types/domain";

export function isAdmin(role?: AppRole) {
  return role === "admin";
}

export function canManageAdmin(role?: AppRole) {
  return isAdmin(role);
}
