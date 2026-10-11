import { queryOptions } from "@tanstack/react-query";

export const checkAuthQueryKey = ["auth"];

export const checkAuthQueryOptions = queryOptions({
  queryKey: checkAuthQueryKey,
  queryFn: async () => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/user/check`,
      {
        credentials: "include",
      },
    );
    if (!res.ok) throw new Error("Not authenticated");
    return res.json();
  },
  staleTime: 1000 * 60 * 5, // cache 5 minutes
  retry: false
});
