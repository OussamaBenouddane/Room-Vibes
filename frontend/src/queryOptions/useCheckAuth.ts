export function useCheckAuthOptions() {
  return {
    queryKey: ["auth"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5555/user/check", {
        credentials: "include"
      });
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // cache 5 minutes
  };
}