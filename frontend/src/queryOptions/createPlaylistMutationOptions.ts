interface CreatePlaylistInput {
  playlistName: string;
  roomId: string;
}

export const createPlaylistMutationOptions = {
  mutationFn: async (data: CreatePlaylistInput) => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/playlist/create`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );

    if (!res.ok) {
      throw new Error(`Failed to create playlist (${res.status})`);
    }

    return res.json();
  },
};
