import type { FormEvent, ReactNode } from "react";
import Modal from "../../home/components/modal";
import { FieldError } from "./popupParts";

interface ConfirmPopupProps {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  pendingLabel?: string;
  icon?: ReactNode;
  isPending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** "Are you sure?" dialog with a red confirm button, for destructive actions. */
const ConfirmPopup = ({
  title,
  message,
  confirmLabel,
  pendingLabel = "Deleting...",
  icon,
  isPending = false,
  error,
  onConfirm,
  onClose,
}: ConfirmPopupProps) => {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isPending) onConfirm();
  };

  return (
    <Modal
      title={title}
      icon={icon}
      onClose={isPending ? () => {} : onClose}
      iconClassName="bg-error text-error-content shadow-error/30"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="text-sm leading-relaxed opacity-80">{message}</div>

        {error && <FieldError>{error}</FieldError>}

        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            autoFocus
            className="cursor-pointer rounded-xl px-5 py-2.5 font-medium transition hover:bg-base-content/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="cursor-pointer rounded-xl bg-error px-5 py-2.5 font-semibold text-error-content shadow-lg shadow-error/30 transition hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
          >
            {isPending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ConfirmPopup;