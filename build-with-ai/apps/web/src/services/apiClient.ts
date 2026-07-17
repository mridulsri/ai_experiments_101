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

let accessToken = "";

const REFRESH_TOKEN_KEY = "family_ledger_refresh_token";
const ACCESS_TOKEN_KEY = "family_ledger_access_token";
let refreshInFlight: Promise<boolean> | null = null;

const withAuthHeaders = (headers: Record<string, string> = {}) => {
  if (!accessToken) {
    return headers;
  }

  return {
    ...headers,
    Authorization: `Bearer ${accessToken}`
  };
};

const parseJson = async <T>(response: Response): Promise<T> => {
  const body = (await response.json()) as unknown;
  if (!response.ok) {
    const error = body as { message?: string };
    throw new Error(error.message ?? "Request failed");
  }

  return body as T;
};

const persistRefreshToken = (token: string) => {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
    return;
  }
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

const readRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY) ?? "";

export const setAccessToken = (token: string) => {
  accessToken = token;
  if (token) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
};

const refreshAccessToken = async (): Promise<boolean> => {
  const refreshToken = readRefreshToken();
  if (!refreshToken) {
    return false;
  }

  try {
    const response = await fetch("/api/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken })
    });

    const data = await parseJson<AuthTokens>(response);
    setAccessToken(data.accessToken);
    persistRefreshToken(data.refreshToken);
    return true;
  } catch {
    setAccessToken("");
    persistRefreshToken("");
    return false;
  }
};

const ensureRefreshed = async (): Promise<boolean> => {
  refreshInFlight ??= refreshAccessToken().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
};

const authFetch = async (input: string, init: RequestInit = {}, allowRetry = true): Promise<Response> => {
  const response = await fetch(input, {
    ...init,
    headers: withAuthHeaders((init.headers as Record<string, string> | undefined) ?? {})
  });

  if (response.status === 401 && allowRetry) {
    const refreshed = await ensureRefreshed();
    if (refreshed) {
      return authFetch(input, init, false);
    }
  }

  return response;
};

export const register = async (payload: { email: string; password: string; displayName: string }) => {
  const response = await fetch("/api/v1/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseJson<{ userId: string; email: string; displayName: string }>(response);
};

export const login = async (payload: { email: string; password: string }) => {
  const response = await fetch("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await parseJson<AuthTokens>(response);
  setAccessToken(data.accessToken);
  persistRefreshToken(data.refreshToken);
  return data;
};

export const logout = async (payload: { refreshToken: string }) => {
  const response = await fetch("/api/v1/auth/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const result = await parseJson<{ success: boolean }>(response);
  setAccessToken("");
  persistRefreshToken("");
  return result;
};

export const bootstrapSession = async (): Promise<boolean> => {
  if (accessToken) {
    return true;
  }

  const storedAccessToken = localStorage.getItem(ACCESS_TOKEN_KEY) ?? "";
  if (storedAccessToken) {
    setAccessToken(storedAccessToken);
    return true;
  }

  return ensureRefreshed();
};

export const createHousehold = async (payload: { name: string; currency: string; timezone: string }) => {
  const response = await authFetch("/api/v1/households", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseJson<CreateHouseholdResponse>(response);
};

export const inviteMember = async (
  householdId: string,
  payload: { email: string; role: "OWNER" | "EDITOR" | "VIEWER" }
) => {
  const response = await authFetch(`/api/v1/households/${householdId}/invite`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseJson<{ id: string; role: string }>(response);
};

export const getMyHouseholds = async () => {
  const response = await authFetch("/api/v1/households/me");
  return parseJson<MyHouseholdsResponse>(response);
};

export const getHealth = async (): Promise<HealthResponse> => {
  const response = await fetch("/api/v1/health");
  return parseJson<HealthResponse>(response);
};
