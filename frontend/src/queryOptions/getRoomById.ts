import { queryOptions } from "@tanstack/react-query";

export const getRoomInfoKey = "roomInfo";

export const getRoomByIdQueryOptions = (roomId: string) =>
  queryOptions({
    queryKey: [getRoomInfoKey, roomId],
    queryFn: async () => {
      const res = await fetch(
        `http://localhost:${import.meta.env.VITE_PORT}/room/${roomId}`,
        {
          credentials: "include",
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch room");
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });
