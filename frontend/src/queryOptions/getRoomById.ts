import { queryOptions } from "@tanstack/react-query";
import { API_URL } from "../utils/config";

export const getRoomInfoKey = "roomInfo";

export const getRoomByIdQueryOptions = (roomId: string) =>
  queryOptions({
    queryKey: [getRoomInfoKey, roomId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/room/${roomId}`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch room");
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });