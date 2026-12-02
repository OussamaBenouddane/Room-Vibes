import type { CSSProperties, ReactNode } from "react";

/**
 * Guaranteed-opaque surface. The theme's base-100 is painted on top of the
 * browser's own Canvas colour (white in light mode, dark in dark mode), so
 * even if the theme colour has transparency the result is solid.
 */
export const SOLID_SURFACE: CSSProperties = {
  backgroundColor: "Canvas",
  backgroundImage: "linear-gradient(var(--color-base-100), var(--color-base-100))",
};

/** Shared text-input look for every popup. Solid background, clear focus ring. */
export const INPUT =
  "w-full rounded-xl border border-base-300 bg-base-content/5 px-4 py-3 text-base outline-none transition placeholder:opacity-50 focus:border-primary focus:bg-base-content/10 focus:ring-4 focus:ring-primary/20";

export const FieldError = ({ children }: { children: ReactNode }) => (
  <p
    role="alert"
    className="rounded-xl border border-error/30 bg-error/10 px-4 py-2.5 text-sm font-medium text-error"
  >
    {children}
  </p>
);

interface PopupActionsProps {
  onCancel: () => void;
  submitLabel: string;
  pendingLabel: string;
  isPending?: boolean;
  disabled?: boolean;
}

/** Cancel + submit row used at the bottom of every popup form. */
export const PopupActions = ({
  onCancel,
  submitLabel,
  pendingLabel,
  isPending = false,
  disabled = false,
}: PopupActionsProps) => (
  <div className="mt-2 flex justify-end gap-3">
    <button
      type="button"
      onClick={onCancel}
      disabled={isPending}
      className="cursor-pointer rounded-xl px-5 py-2.5 font-medium transition hover:bg-base-200 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Cancel
    </button>
    <button
      type="submit"
      disabled={disabled || isPending}
      className="cursor-pointer rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-content shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
    >
      {isPending ? pendingLabel : submitLabel}
    </button>
  </div>
);