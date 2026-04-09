import { useQuery } from "@tanstack/react-query"
import { useCheckAuthOptions } from "../queryOptions/useCheckAuth"
import { Navigate } from "react-router-dom"

const ProtectedRoute = ({ children }: any) => {
  const { data, isLoading } = useQuery(
    useCheckAuthOptions()
  )
  if (isLoading) {
    return <h1>Loading...</h1>
  }
  if (!data?.loggedIn) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default ProtectedRoute