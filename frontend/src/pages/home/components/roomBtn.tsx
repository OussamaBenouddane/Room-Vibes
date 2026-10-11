import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "ghost";

interface RoomBtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-content shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40",
  outline:
    "border border-base-content/15 bg-base-100/70 backdrop-blur hover:border-primary/50 hover:bg-primary/5",
  ghost: "hover:bg-base-content/10",
};

const RoomBtn = ({
  children,
  className = "",
  variant = "primary",
  icon,
  type = "button",
  ...props
}: RoomBtnProps) => {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};

export default RoomBtn;