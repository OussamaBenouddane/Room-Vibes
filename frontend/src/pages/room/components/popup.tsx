import type { FormEvent, ReactNode } from "react";
import Modal from "../../home/components/modal";
import { FieldError, PopupActions } from "./popupParts";

interface PopupProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel: string;
  pendingLabel?: string;
  isSubmitting?: boolean;
  isSubmitDisabled?: boolean;
  error?: string | null;
  children: ReactNode;
}

const Popup = ({
  title,
  subtitle,
  icon,
  onClose,
  onSubmit,
  submitLabel,
  pendingLabel = "Saving...",
  isSubmitting = false,
  isSubmitDisabled = false,
  error,
  children,
}: PopupProps) => {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSubmitDisabled) return;
    onSubmit();
  };

  return (
    <Modal title={title} subtitle={subtitle} icon={icon} onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {children}

        {error && <FieldError>{error}</FieldError>}

        <PopupActions
          onCancel={onClose}
          submitLabel={submitLabel}
          pendingLabel={pendingLabel}
          isPending={isSubmitting}
          disabled={isSubmitDisabled}
        />
      </form>
    </Modal>
  );
};

export default Popup;