import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  bootstrapSession,
  createHousehold,
  getMyHouseholds,
  inviteMember,
  login,
  logout,
  register,
  setAccessToken
} from "@/services/apiClient";

const ACCESS_TOKEN_KEY = "family_ledger_access_token";

export const useAuthStore = defineStore("auth", () => {
  const accessToken = ref<string>(localStorage.getItem(ACCESS_TOKEN_KEY) ?? "");
  const activeHouseholdId = ref<string>("");
  const role = ref<string>("VIEWER");
  const busy = ref(false);

  const isAuthenticated = computed(() => accessToken.value.length > 0);
  const needsOnboarding = computed(() => isAuthenticated.value && !activeHouseholdId.value);

  const persistToken = (token: string) => {
    accessToken.value = token;
    if (token) {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
    setAccessToken(token);
  };

  const parseClaims = (token: string) => {
    try {
      const payload = token.split(".")[1];
      if (!payload) {
        return;
      }
      const normalized = payload.replaceAll("-", "+").replaceAll("_", "/");
      const decoded = JSON.parse(atob(normalized));
      activeHouseholdId.value = decoded.householdId ?? "";
      role.value = decoded.role ?? "VIEWER";
    } catch {
      // Keep the last known auth context if protected bootstrap calls fail.
    }
  };

  const initialize = () => {
    if (accessToken.value) {
      setAccessToken(accessToken.value);
      parseClaims(accessToken.value);
    }
  };

  const hydrateHouseholdContext = async () => {
    if (!isAuthenticated.value) {
      return;
    }

    const context = await getMyHouseholds();
    const firstMembership = context.memberships[0];
    if (!firstMembership) {
      activeHouseholdId.value = "";
      role.value = "VIEWER";
      return;
    }

    activeHouseholdId.value = firstMembership.household.id;
    role.value = firstMembership.role;
  };

  const bootstrapAuth = async () => {
    try {
      if (isAuthenticated.value) {
        await hydrateHouseholdContext();
        return;
      }

      const hasSession = await bootstrapSession();
      if (!hasSession) {
        return;
      }

      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (token) {
        persistToken(token);
        parseClaims(token);
        await hydrateHouseholdContext();
      }
    } catch {
      activeHouseholdId.value = "";
      role.value = "VIEWER";
    }
  };

  const loginWithPassword = async (email: string, password: string) => {
    busy.value = true;
    try {
      const response = await login({ email, password });
      persistToken(response.accessToken);
      parseClaims(response.accessToken);
      await hydrateHouseholdContext();
    } finally {
      busy.value = false;
    }
  };

  const registerAccount = async (email: string, password: string, displayName: string) => {
    busy.value = true;
    try {
      await register({ email, password, displayName });
      await loginWithPassword(email, password);
    } finally {
      busy.value = false;
    }
  };

  const createInitialHousehold = async (name: string, currency: string, timezone: string) => {
    busy.value = true;
    try {
      const response = await createHousehold({ name, currency, timezone });
      activeHouseholdId.value = response.household.id;
      role.value = "OWNER";
    } finally {
      busy.value = false;
    }
  };

  const inviteToHousehold = async (email: string, memberRole: "OWNER" | "EDITOR" | "VIEWER") => {
    if (!activeHouseholdId.value) {
      throw new Error("No active household selected");
    }

    return inviteMember(activeHouseholdId.value, { email, role: memberRole });
  };

  const signOut = async () => {
    const current = localStorage.getItem("family_ledger_refresh_token") ?? "";
    if (current) {
      await logout({ refreshToken: current });
    }
    persistToken("");
    activeHouseholdId.value = "";
    role.value = "VIEWER";
  };

  initialize();
  void bootstrapAuth();

  return {
    accessToken,
    activeHouseholdId,
    role,
    busy,
    isAuthenticated,
    needsOnboarding,
    hydrateHouseholdContext,
    loginWithPassword,
    registerAccount,
    createInitialHousehold,
    inviteToHousehold,
    signOut
  };
});
