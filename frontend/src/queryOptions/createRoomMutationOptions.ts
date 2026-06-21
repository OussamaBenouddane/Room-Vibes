export const createRoomMutationOptions = {
  mutationFn: async ( data: { name: string; allowGuests: boolean; maxUploads: number; uploadCoolDown: number }) => {
    const res = await fetch("http://localhost:5555/room/create", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
};
