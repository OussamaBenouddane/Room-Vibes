
export const guestLoginMutationOptions = {
  mutationFn: async () => {
    const res = await fetch("http://localhost:5555/user/guest", {
      method: "POST",
      credentials: "include",
    });
    return res.json();
  },
};

// mutations.ts
export const createLoginMutationFn = (signed: boolean, info: object) =>
  async () => {
    const res = await fetch(
      "http://localhost:5555/user/" + (signed ? "login" : "register"),
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(info),
      }
    );

    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  };