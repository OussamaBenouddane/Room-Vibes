interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`w-70 text-textprimary placeholder:text-taupe-500 dark:placeholder:text-textsecondary border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300 ${className}`}
      {...props}
    />
  );
}
