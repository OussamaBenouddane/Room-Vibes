import type { FormEvent, ReactNode } from "react";
import useClickOutside from "../../../hooks/useClickOutside";

interface PopupProps {
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel: string;
  pendingLabel?: string;
  isSubmitting?: boolean;
  isSubmitDisabled?: boolean;
  widthClassName?: string;
  children: ReactNode;
}

const Popup = ({
  title,
  onClose,
  onSubmit,
  submitLabel,
  pendingLabel = "Saving...",
  isSubmitting = false,
  isSubmitDisabled = false,
  widthClassName = "w-100",
  children,
}: PopupProps) => {
  const popupRef = useClickOutside(onClose);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting || isSubmitDisabled) return;

    onSubmit();
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-md z-50">
      <div
        ref={popupRef}
        className={`bg-base-100 rounded-3xl p-6 ${widthClassName} shadow-2xl`}
      >
        <h2 className="text-2xl font-bold mb-4">{title}</h2>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {children}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || isSubmitDisabled}
            >
              {isSubmitting ? pendingLabel : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Popup;