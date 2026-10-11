import { queryOptions } from "@tanstack/react-query";

export const getRoomsQueryKey = ["rooms"];

export const getRoomsQueryOptions = queryOptions({
  queryKey: getRoomsQueryKey,
  queryFn: async () => {
    const res = await fetch(`http://localhost:${import.meta.env.VITE_PORT}/room/me`, {
      credentials: "include",
    });
    return res.json();
  },
  staleTime: 1000 * 60 * 5,
});
