import { useState } from "react";
import { useThemeStore } from "../../stores/themeStore";
import { Title } from "./components/title";
import { FormSection } from "./sections/formSection";

const LoginPage = () => {
  const { toggle } = useThemeStore();
  const [signed, setSigned] = useState(true);

  const toggleSigned = () => setSigned(!signed);

  return (
    <div className="flex justify-center items-center h-screen w-screen dark:bg-gray-800">
      <div className="flex flex-col items-center gap-7">
        <Title signed={signed} />
        <FormSection signed={signed} toggleSigned={toggleSigned} />

      </div>
    </div>
  );
};

export default LoginPage;
