import { queryOptions } from "@tanstack/react-query";
import { API_URL } from "../utils/config";

export const getCurrentUserKey = "currentUser";

// NOTE: adjust this path to wherever `checkAuthStatus` is actually mounted
// in your userRoutes.ts (e.g. it might be "/user/status", "/user/me", etc).
const AUTH_STATUS_URL = `${API_URL}/user/check`;

interface AuthStatusResponse {
  loggedIn: boolean;
  user?: {
    _id: string;
    userName?: string;
    email?: string;
    isGuest: boolean;
  };
}

export const getCurrentUserQueryOptions = queryOptions({
  queryKey: [getCurrentUserKey],
  queryFn: async (): Promise<AuthStatusResponse> => {
    const res = await fetch(AUTH_STATUS_URL, { credentials: "include" });
    if (!res.ok) throw new Error("Failed to fetch auth status");
    return res.json();
  },
});