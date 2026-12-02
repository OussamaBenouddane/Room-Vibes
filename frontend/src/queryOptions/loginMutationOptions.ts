// The server answers with { errors: [...] } for validation problems and
// { error: "..." } for everything else. Normalise both (and empty or
// non-JSON bodies) into { errors: string[] } so the form can show them.
const toFormErrors = (data: any, status: number): { errors: string[] } => ({
  errors: Array.isArray(data?.errors)
    ? data.errors
    : data?.error
      ? [data.error]
      : [`Request failed (${status})`],
});

export const guestLoginMutationOptions = {
  mutationFn: async () => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/user/guest`,
      {
        method: "POST",
        credentials: "include",
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw toFormErrors(data, res.status);
    return data;
  },
};

export const createLoginMutationFn =
  (signed: boolean, info: object) => async () => {
    const res = await fetch(
      `http://localhost:${import.meta.env.VITE_PORT}/user/` +
        (signed ? "login" : "register"),
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(info),
      },
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw toFormErrors(data, res.status);
    return data;
  };