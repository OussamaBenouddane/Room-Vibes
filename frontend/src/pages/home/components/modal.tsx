import { useEffect } from "react";
import type { ReactNode } from "react";
import useClickOutside from "../../../hooks/useClickOutside";
import { XIcon } from "./icons";

interface ModalProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

const Modal = ({ title, subtitle, icon, onClose, children }: ModalProps) => {
  const ref = useClickOutside(onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-3xl border border-base-300/60 bg-base-100 p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start gap-4">
          {icon && (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold leading-tight">{title}</h2>
            {subtitle && <p className="mt-1 text-sm opacity-60">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg opacity-60 transition hover:bg-base-200 hover:opacity-100"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

export default Modal;