import { useState } from "react";
import { Input } from "../../../components/ui/input";
import { ContinueAsGuest } from "../components/continueAsGuest";
import { Submit } from "../components/submit";
import { ErrorList } from "../components/errorsList";
import GoogleAuthBtn from "../components/googleAuthBtn";

export const FormSection = ({ signed, toggleSigned }: { signed: boolean; toggleSigned: () => void }) => {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const toggleText = signed
    ? { question: "Don't have an account?", action: "Register" }
    : { question: "Already have an account?", action: "Login" };

  return (
    <form
      className="flex flex-col gap-6 items-center"
      onSubmit={(e) => e.preventDefault()}
    >
      <Input type="text" placeholder="Username" onChange={(e) => setUserName(e.target.value)} />
      {!signed && (
        <Input type="text" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      )}
      <Input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

      <ErrorList errors={errors} />

      <Submit signed={signed} userName={userName} email={email} password={password} setErrors={setErrors} />
      
      <GoogleAuthBtn />

      <div className="flex flex-col gap-2 items-center">
        <p className="text-sm text-blue-400">
          {toggleText.question}
          <span className="cursor-pointer text-blue-600 ml-1" onClick={() => { toggleSigned(); setErrors([]); }}>
            {toggleText.action}
          </span>
        </p>
        <ContinueAsGuest />
      </div>
    </form>
  );
};