import { queryOptions } from "@tanstack/react-query";
import { API_URL } from "../utils/config";

export const checkAuthQueryKey = ["auth"];

export const checkAuthQueryOptions = queryOptions({
  queryKey: checkAuthQueryKey,
  queryFn: async () => {
    const res = await fetch(`${API_URL}/user/check`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Not authenticated");
    return res.json();
  },
  staleTime: 1000 * 60 * 5, // cache 5 minutes
  retry: false,
});