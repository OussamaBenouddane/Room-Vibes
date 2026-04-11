export const Title = ({ signed }: { signed: boolean }) => {
  return (
    <div className="relative flex justify-center w-37.5 h-12.5">
      <h1
        className={`absolute text-textprimary text-4xl font-bold transition-opacity duration-300 ${
          signed ? "opacity-100" : "opacity-0"
        }`}
      >
        Login
      </h1>

      <h1
        className={`absolute text-textprimary text-4xl font-bold transition-opacity duration-300 ${
          signed ? "opacity-0" : "opacity-100"
        }`}
      >
        Register
      </h1>
    </div>
  );
};
