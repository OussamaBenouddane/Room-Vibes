import { useMutation, useQueryClient } from "@tanstack/react-query";
import { guestLoginMutationOptions } from "../../../queryOptions/loginMutationOptions";
import { useNavigate } from "react-router-dom";
import { checkAuthQueryKey } from "../../../queryOptions/checkAuthOptions";

export const ContinueAsGuest = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient(); 

  const mutation = useMutation({
    ...guestLoginMutationOptions,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: checkAuthQueryKey,
      });
      navigate("/");
    },
  });

  return (
    <span
      className="cursor-pointer text-sm text-blue-400"
      onClick={() => mutation.mutate()}
    >
      Continue as guest
    </span>
  );
};