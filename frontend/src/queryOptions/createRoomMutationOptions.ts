export const createRoomMutationOptions = {
  mutationFn: async (data: {
    name: string;
    allowGuests: boolean;
    maxUploads: number;
    uploadCoolDown: number;
  }) => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/room/create`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );

    const body = await res.json().catch(() => null);

    // Throw on 4xx/5xx so useMutation's onError / isError actually fire
    // (previously a failed request still ran onSuccess with an error body).
    if (!res.ok) {
      throw new Error(body?.error ?? "Failed to create room");
    }

    return body;
  },
};