import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createLoginMutationFn } from "../../../queryOptions/loginMutationOptions";
import { checkAuthQueryKey } from "../../../queryOptions/checkAuthOptions";

type SubmitProps = {
  signed: boolean;
  setErrors: (errors: string[]) => void;
  userName: string;
  email: string;
  password: string;
};

export const Submit = ({
  signed,
  setErrors,
  userName,
  email,
  password,
}: SubmitProps) => {
  const navigate = useNavigate();
  // Hooks must be called while rendering, not inside callbacks.
  const queryClient = useQueryClient();

  const info = signed ? { userName, password } : { userName, email, password };

  const mutation = useMutation({
    mutationFn: createLoginMutationFn(signed, info),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: checkAuthQueryKey,
      });
      navigate("/");
    },
    onError: (error: unknown) => {
      // The server sends { errors: [...] }; anything else (network failure,
      // a thrown Error) falls back to its message instead of hiding it.
      const e = error as { errors?: string[]; message?: string } | null;
      setErrors(
        e?.errors ?? (e?.message ? [e.message] : ["An unexpected error occurred."]),
      );
    },
  });

  return (
    <button
      type="button"
      className="cursor-pointer px-11 py-2 bg-primary text-light-text rounded"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? "Please wait…" : signed ? "Log In" : "Register"}
    </button>
  );
};