import { Input } from "../../components/ui/input";
import { useThemeStore } from "../../stores/themeStore";

const LoginPage = () => {
  const {toggle} = useThemeStore();
  const errors: string[] = [];
  return (
    <div className="flex justify-center items-center h-screen w-screen dark:bg-gray-800">
      <div className="flex flex-col items-center gap-5">
        <h1>Login</h1>
        <form className="flex flex-col gap-8 items-center">
          <Input type="text" placeholder="Username" />
          <Input type="password" placeholder="Password" />
          <button type="submit">Login</button>
        </form>
        <div>
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
        <button onClick={toggle}>Toggle Theme</button>
      </div>
    </div>
  );
};

export default LoginPage;
