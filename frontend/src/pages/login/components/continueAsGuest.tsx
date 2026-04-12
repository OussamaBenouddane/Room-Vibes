import { useMutation, useQueryClient } from "@tanstack/react-query";
import { guestLoginMutationOptions } from "../../../queryOptions/loginMutationOptions";
import { useNavigate } from "react-router-dom";
import { checkAuthQueryKey } from "../../../queryOptions/useCheckAuth";

export const ContinueAsGuest = () => {
  const navigate = useNavigate();
  const mutation = useMutation({
    ...guestLoginMutationOptions,
    onSuccess: async () => {
      const queryClient = useQueryClient();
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
