import { queryOptions } from "@tanstack/react-query";
import { API_URL } from "../utils/config";

export const getRoomsQueryKey = ["rooms"];

export const getRoomsQueryOptions = queryOptions({
  queryKey: getRoomsQueryKey,
  queryFn: async () => {
    const res = await fetch(`${API_URL}/room/me`, {
      credentials: "include",
    });
    return res.json();
  },
  staleTime: 1000 * 60 * 5,
});