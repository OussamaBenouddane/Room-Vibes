import { useEffect } from "react";
import type { ReactNode } from "react";
import useClickOutside from "../../../hooks/useClickOutside";
import { XIcon } from "./icons";
import { SOLID_SURFACE } from "../../room/components/popupParts";

interface ModalProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** Overrides the icon tile colours (defaults to the primary colour). */
  iconClassName?: string;
  onClose: () => void;
  children: ReactNode;
}

const Modal = ({
  title,
  subtitle,
  icon,
  iconClassName = "bg-primary text-primary-content shadow-primary/30",
  onClose,
  children,
}: ModalProps) => {
  const ref = useClickOutside(onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    // Darker, lightly blurred backdrop so the page behind never bleeds
    // through the dialog.
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={SOLID_SURFACE}
        className="isolate w-full max-w-md overflow-hidden rounded-3xl border border-base-content/15 shadow-2xl shadow-black/50"
      >
        {/* Accent strip */}
        <div className="h-1.5 w-full bg-linear-to-r from-primary via-secondary to-accent" />

        {/* Header on a slightly different solid surface */}
        <div className="flex items-start gap-4 border-b border-base-content/10 bg-base-content/5 px-6 py-5">
          {icon && (
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg ${iconClassName}`}>
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold leading-tight">{title}</h2>
            {subtitle && <p className="mt-1 text-sm opacity-70">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg opacity-60 transition hover:bg-base-content/10 hover:opacity-100"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export default Modal;