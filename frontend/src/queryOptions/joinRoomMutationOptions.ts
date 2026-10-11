export interface JoinRoomResponse {
  room: { _id: string; roomName: string };
}

export const joinRoomMutationOptions = {
  mutationKey: ["joinRoom"],
  mutationFn: async (roomId: string): Promise<JoinRoomResponse> => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/room/${roomId}/join`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const body = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(body?.error ?? "Couldn't join the room. Try again.");
    }

    return body;
  },
};