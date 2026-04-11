import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

export const ContinueAsGuest = () => {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("http://localhost:5555/user/guest", { method: "POST", credentials: "include" });
      return res.json();
    },
    onSuccess: () => {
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