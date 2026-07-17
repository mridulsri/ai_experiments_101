import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory } from "vue-router";
import { describe, expect, it } from "vitest";
import { buildRouter } from "@/router";

const makeToken = (payload: Record<string, unknown>) => {
  const encoded = btoa(JSON.stringify(payload)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `header.${encoded}.signature`;
};

describe("auth and onboarding route guards", () => {
  it("redirects unauthenticated users from dashboard to auth", async () => {
    setActivePinia(createPinia());
    const router = buildRouter(createMemoryHistory());

    await router.push("/");
    await router.isReady();

    expect(router.currentRoute.value.name).toBe("auth");
  });

  it("redirects authenticated users without household from dashboard to onboarding", async () => {
    localStorage.setItem("family_ledger_access_token", makeToken({ sub: "u1", role: "VIEWER", householdId: "" }));
    setActivePinia(createPinia());

    const router = buildRouter(createMemoryHistory());
    await router.push("/");
    await router.isReady();

    expect(router.currentRoute.value.name).toBe("onboarding");
  });

  it("allows authenticated users with household to access dashboard", async () => {
    localStorage.setItem(
      "family_ledger_access_token",
      makeToken({ sub: "u1", role: "OWNER", householdId: "household_1" })
    );
    setActivePinia(createPinia());

    const router = buildRouter(createMemoryHistory());
    await router.push("/");
    await router.isReady();

    expect(router.currentRoute.value.name).toBe("dashboard");
  });
});
