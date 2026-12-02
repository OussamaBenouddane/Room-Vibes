import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL } from "../utils/config";

// ⚠️ Adjust this to match how your server mounts the router
// (e.g. app.use("/api/playlists", playlistRoutes)).
const PLAYLIST_API = `${API_URL}/playlist`;

export type DeleteTarget =
  | { kind: "playlist"; playlistId: string }
  | { kind: "video"; playlistId: string; index: number; link: string };

export const useRoomDeletions = (roomId: string) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      const url =
        target.kind === "playlist"
          ? `${PLAYLIST_API}/${roomId}/${target.playlistId}`
          : `${PLAYLIST_API}/${roomId}/${target.playlistId}/videos/${target.index}?link=${encodeURIComponent(
              target.link,
            )}`;

      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Couldn't delete. Try again.");
      return body;
    },
    onSuccess: () => {
      // Refetch whichever query holds this room, without needing to know
      // the exact query key shape.
      queryClient.invalidateQueries({
        predicate: (q) => JSON.stringify(q.queryKey).includes(roomId),
      });
    },
  });

  return {
    remove: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.isError ? (mutation.error as Error).message : null,
    reset: mutation.reset,
  };
};