import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

type SubmitProps = {
  signed: boolean;
  setErrors: (errors: string[]) => void;
  userName: string;
  email: string;
  password: string;
};

export const Submit = ({ signed, setErrors, userName, email, password }: SubmitProps) => {
  const navigate = useNavigate();

  // Derived value — no state needed, avoids re-render on every keystroke
  const info = signed
    ? { userName, password }
    : { userName, email, password };

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(
        "http://localhost:5555/user/" + (signed ? "login" : "register"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(info),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw data; 
      }

      return data;
    },
    onSuccess: () => {
      navigate("/");
    },
    onError: (error: { errors: string[] }) => {
      setErrors(error.errors ?? ["An unexpected error occurred."]);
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