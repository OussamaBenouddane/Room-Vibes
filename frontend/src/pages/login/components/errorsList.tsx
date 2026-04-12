export const ErrorList = ({ errors }: { errors: string[] }) => {
  if (errors.length === 0) return null;
  return (
    <ul className="border-2 border-red-500 px-11 py-5 rounded-md bg-pink-200">
      {errors.map((error) => (
        <li className="text-red-600 list-disc" key={error}>
          {error}
        </li>
      ))}
    </ul>
  );
};
