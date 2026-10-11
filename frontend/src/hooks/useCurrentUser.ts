import { useQuery } from "@tanstack/react-query";
import { getCurrentUserQueryOptions } from "../queryOptions/getCurrentUser";

export function useCurrentUser() {
  const { data } = useQuery(getCurrentUserQueryOptions);
  return data?.loggedIn ? data.user ?? null : null;
}