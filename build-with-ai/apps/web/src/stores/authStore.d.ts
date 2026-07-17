export declare const useAuthStore: import("pinia").StoreDefinition<"auth", Pick<{
    accessToken: import("vue").Ref<string, string>;
    activeHouseholdId: import("vue").Ref<string, string>;
    role: import("vue").Ref<string, string>;
    busy: import("vue").Ref<boolean, boolean>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    needsOnboarding: import("vue").ComputedRef<boolean>;
    hydrateHouseholdContext: () => Promise<void>;
    loginWithPassword: (email: string, password: string) => Promise<void>;
    registerAccount: (email: string, password: string, displayName: string) => Promise<void>;
    createInitialHousehold: (name: string, currency: string, timezone: string) => Promise<void>;
    inviteToHousehold: (email: string, memberRole: "OWNER" | "EDITOR" | "VIEWER") => Promise<{
        id: string;
        role: string;
    }>;
    signOut: () => Promise<void>;
}, "accessToken" | "activeHouseholdId" | "role" | "busy">, Pick<{
    accessToken: import("vue").Ref<string, string>;
    activeHouseholdId: import("vue").Ref<string, string>;
    role: import("vue").Ref<string, string>;
    busy: import("vue").Ref<boolean, boolean>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    needsOnboarding: import("vue").ComputedRef<boolean>;
    hydrateHouseholdContext: () => Promise<void>;
    loginWithPassword: (email: string, password: string) => Promise<void>;
    registerAccount: (email: string, password: string, displayName: string) => Promise<void>;
    createInitialHousehold: (name: string, currency: string, timezone: string) => Promise<void>;
    inviteToHousehold: (email: string, memberRole: "OWNER" | "EDITOR" | "VIEWER") => Promise<{
        id: string;
        role: string;
    }>;
    signOut: () => Promise<void>;
}, "isAuthenticated" | "needsOnboarding">, Pick<{
    accessToken: import("vue").Ref<string, string>;
    activeHouseholdId: import("vue").Ref<string, string>;
    role: import("vue").Ref<string, string>;
    busy: import("vue").Ref<boolean, boolean>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    needsOnboarding: import("vue").ComputedRef<boolean>;
    hydrateHouseholdContext: () => Promise<void>;
    loginWithPassword: (email: string, password: string) => Promise<void>;
    registerAccount: (email: string, password: string, displayName: string) => Promise<void>;
    createInitialHousehold: (name: string, currency: string, timezone: string) => Promise<void>;
    inviteToHousehold: (email: string, memberRole: "OWNER" | "EDITOR" | "VIEWER") => Promise<{
        id: string;
        role: string;
    }>;
    signOut: () => Promise<void>;
}, "hydrateHouseholdContext" | "loginWithPassword" | "registerAccount" | "createInitialHousehold" | "inviteToHousehold" | "signOut">>;
