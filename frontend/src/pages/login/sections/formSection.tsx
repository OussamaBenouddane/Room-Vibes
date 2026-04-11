import { useState } from "react";
import { Input } from "../../../components/ui/input";
import { ContinueAsGuest } from "../components/continueAsGuest";
import { Submit } from "../components/submit";

export const FormSection = ({
  signed,
  toggleSigned,
}: {
  signed: boolean;
  toggleSigned: () => void;
}) => {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  return (
    // onSubmit prevents the browser from reloading the page when Enter is pressed
    <form
      className="flex flex-col gap-6 items-center"
      onSubmit={(e) => e.preventDefault()}
    >
      <Input
        type="text"
        placeholder="Username"
        onChange={(e) => setUserName(e.target.value)}
      />
      {!signed && (
        <Input
          type="text"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />
      )}
      <Input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      {errors.length > 0 && (
        <ul className="border-2 border-red-500 px-11 py-5 rounded-md bg-pink-200">
          {errors.map((error) => (
            <li className="text-red-600 list-disc" key={error}>{error}</li>
          ))}
        </ul>
      )}
      <Submit
        signed={signed}
        userName={userName}
        email={email}
        password={password}
        setErrors={setErrors}
      />
      <div className="flex flex-col gap-2 items-center">
        <p className="text-sm text-blue-400">
          {signed ? "Don't have an account? " : "Already have an account? "}
          <span
            className="cursor-pointer text-blue-600 ml-1"
            onClick={() => {
              toggleSigned();
              setErrors([]);
            }}
          >
            {signed ? "Register" : "Login"}
          </span>
        </p>
        <ContinueAsGuest />
      </div>
    </form>
  );
};
