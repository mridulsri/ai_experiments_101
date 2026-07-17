interface HealthResponse {
    status: string;
    service: string;
    timestamp: string;
}
interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: string;
}
interface MyHouseholdsResponse {
    memberships: Array<{
        membershipId: string;
        role: "OWNER" | "EDITOR" | "VIEWER";
        household: {
            id: string;
            name: string;
            currency: string;
            timezone: string;
        };
    }>;
}
interface CreateHouseholdResponse {
    household: {
        id: string;
        name: string;
        currency: string;
        timezone: string;
    };
}
export declare const setAccessToken: (token: string) => void;
export declare const register: (payload: {
    email: string;
    password: string;
    displayName: string;
}) => Promise<{
    userId: string;
    email: string;
    displayName: string;
}>;
export declare const login: (payload: {
    email: string;
    password: string;
}) => Promise<AuthTokens>;
export declare const logout: (payload: {
    refreshToken: string;
}) => Promise<{
    success: boolean;
}>;
export declare const bootstrapSession: () => Promise<boolean>;
export declare const createHousehold: (payload: {
    name: string;
    currency: string;
    timezone: string;
}) => Promise<CreateHouseholdResponse>;
export declare const inviteMember: (householdId: string, payload: {
    email: string;
    role: "OWNER" | "EDITOR" | "VIEWER";
}) => Promise<{
    id: string;
    role: string;
}>;
export declare const getMyHouseholds: () => Promise<MyHouseholdsResponse>;
export declare const getHealth: () => Promise<HealthResponse>;
export {};
