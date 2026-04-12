import { useQuery } from "@tanstack/react-query";
import { useCheckAuthOptions } from "../queryOptions/useCheckAuth";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }: any) => {
  const { data, isLoading, isFetching } = useQuery(useCheckAuthOptions);

  if (isLoading || isFetching) {
    return <h1>Loading...</h1>;
  }

  if (!data?.loggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
};