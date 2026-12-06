import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import type { Profile } from "../src/pages/tracking/api/tracking-api";
import {
  rememberScreenRole,
  restoreScreenLayout,
} from "../src/pages/tracking/model/screen-role";

const profile: Profile = {
  id: "profile-1",
  name: "Подопечный",
  role: "MANAGER",
  zone: "UTC",
  caregiver: null,
};

function installWindow(
  t: TestContext,
  browser: { readonly localStorage: Pick<Storage, "getItem" | "setItem"> },
) {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: browser,
  });
  t.after(() => Reflect.deleteProperty(globalThis, "window"));
}

test("home restores only the last selected screen for one manager profile", (t) => {
  const values = new Map<string, string>();
  installWindow(t, {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        values.set(key, value);
      },
    },
  });
  assert.equal(restoreScreenLayout("home", [profile], null), null);
  for (const role of ["MANAGER", "PATIENT", "CAREGIVER"] as const) {
    rememberScreenRole(role);
    assert.deepEqual([...values.values()], [role]);
    assert.deepEqual(restoreScreenLayout("home", [profile], null), {
      id: profile.id,
      role,
    });
  }
  const [key] = values.keys();
  values.set(key, "UNKNOWN");
  assert.equal(restoreScreenLayout("home", [profile], null), null);
});

test("ambiguous, unknown and non-manager profiles bypass the preference", (t) => {
  let reads = 0;
  installWindow(t, {
    localStorage: {
      getItem: () => {
        reads++;
        return "MANAGER";
      },
      setItem: () => {},
    },
  });
  assert.equal(restoreScreenLayout("event", [profile], "unknown"), null);
  assert.equal(restoreScreenLayout("event", [profile], null), null);
  assert.equal(restoreScreenLayout("home", [], null), null);
  assert.equal(
    restoreScreenLayout(
      "home",
      [profile, { ...profile, id: "profile-2" }],
      null,
    ),
    null,
  );
  for (const role of ["PATIENT", "CAREGIVER"] as const) {
    assert.equal(
      restoreScreenLayout("home", [{ ...profile, role }], null),
      null,
    );
  }
  assert.equal(reads, 0);
});

test("deep links keep their target profile and use a compatible screen", (t) => {
  let saved: string | null = null;
  installWindow(t, {
    localStorage: {
      getItem: () => saved,
      setItem: (_, value) => {
        saved = value;
      },
    },
  });
  const second = { ...profile, id: "profile-2" };
  const patients = [profile, second];
  assert.deepEqual(restoreScreenLayout("event", patients, second.id), {
    id: second.id,
    role: "MANAGER",
  });
  assert.equal(saved, null);
  rememberScreenRole("PATIENT");
  assert.deepEqual(restoreScreenLayout("event", patients, second.id), {
    id: second.id,
    role: "PATIENT",
  });
  assert.deepEqual(restoreScreenLayout("plan", [profile], null), {
    id: profile.id,
    role: "PATIENT",
  });
  assert.equal(restoreScreenLayout("inbox", [profile], null), null);
  assert.equal(restoreScreenLayout("chat", [profile], null), null);
});

test("a browser blocking local storage still allows startup and screen selection", (t) => {
  installWindow(t, {
    get localStorage(): never {
      throw new Error("Storage blocked");
    },
  });
  assert.equal(restoreScreenLayout("home", [profile], null), null);
  assert.doesNotThrow(() => rememberScreenRole("MANAGER"));
  assert.deepEqual(
    restoreScreenLayout("event", [profile], profile.id, "PATIENT"),
    {
      id: profile.id,
      role: "PATIENT",
    },
  );
});
