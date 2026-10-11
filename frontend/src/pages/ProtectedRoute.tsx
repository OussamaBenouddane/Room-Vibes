import { useQuery } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { checkAuthQueryOptions } from "../queryOptions/checkAuthOptions";
import Loading from "../components/ui/loading";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { data, isLoading } = useQuery(checkAuthQueryOptions);

  if (isLoading) {
    return <Loading />;
  }

  if (!data?.loggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
