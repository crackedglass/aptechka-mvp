import type { Profile, Role } from "../api/tracking-api";

const storageKey = "aptechka.screen-role.v1";

export type ScreenLayout = { id: string; role: Role };

export function canOpenRoleView(view: string, role: Role | undefined) {
  if (["inbox", "courses", "history", "devices", "camera"].includes(view)) {
    return role === "MANAGER";
  }
  return role !== "PATIENT" || (view !== "stock" && view !== "chat");
}

export function restoreScreenLayout(
  view: string,
  profiles: Profile[],
  patientId: string | null,
  sessionRole?: Role,
): ScreenLayout | null {
  const profile = patientId
    ? profiles.find((candidate) => candidate.id === patientId)
    : view !== "event" && profiles.length === 1
      ? profiles[0]
      : undefined;
  if (profile?.role !== "MANAGER") return null;

  try {
    const role = sessionRole ?? window.localStorage.getItem(storageKey);
    if (
      (role === "MANAGER" || role === "CAREGIVER" || role === "PATIENT") &&
      canOpenRoleView(view, role)
    ) {
      return { id: profile.id, role };
    }
  } catch {
    // Storage can be unavailable in private or restricted browsing.
  }
  return view === "event" ? { id: profile.id, role: profile.role } : null;
}

export function rememberScreenRole(role: Role) {
  try {
    window.localStorage.setItem(storageKey, role);
  } catch {
    // The chosen screen still works for the current session.
  }
}
