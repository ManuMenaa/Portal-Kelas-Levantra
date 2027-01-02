import type { ReactNode } from "react";
import { toast as sonnerToast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export type ToastVariant = "info" | "success" | "warning" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string;
  title?: string;
  description?: string;
  duration?: number;
  action?: ToastAction;
}

export interface ToastItem extends ToastOptions {
  id: string;
  variant: ToastVariant;
  message: string;
  duration: number;
  revision: number;
}

type SonnerToastOptions = NonNullable<Parameters<typeof sonnerToast.info>[1]>;

const MAX_VISIBLE_TOASTS = 4;

const DEFAULT_DURATION_MS: Record<ToastVariant, number> = {
  info: 4500,
  success: 4500,
  warning: 6000,
  error: 7000,
};

let toastSequence = 0;

function showToast(
  variant: ToastVariant,
  message: string,
  options?: ToastOptions,
): string {
  const normalizedMessage = message.trim();
  if (!normalizedMessage) {
    return "";
  }

  const normalizedId = options?.id?.trim() || `toast-${++toastSequence}`;
  const normalizedTitle = options?.title?.trim() || undefined;
  const normalizedDescription = options?.description?.trim() || undefined;
  const duration =
    typeof options?.duration === "number" &&
    !Number.isNaN(options.duration) &&
    options.duration >= 0
      ? options.duration === 0
        ? Number.POSITIVE_INFINITY
        : options.duration
      : DEFAULT_DURATION_MS[variant];

  const primaryText = normalizedTitle ?? normalizedMessage;
  let descriptionNode: ReactNode;

  if (normalizedTitle && normalizedDescription) {
    descriptionNode = (
      <div className="space-y-1">
        <p className="wrap-break-word text-sm leading-relaxed">
          {normalizedMessage}
        </p>
        <p className="wrap-break-word text-xs leading-relaxed opacity-85">
          {normalizedDescription}
        </p>
      </div>
    );
  } else if (normalizedTitle) {
    descriptionNode = normalizedMessage;
  } else {
    descriptionNode = normalizedDescription;
  }

  const action = options?.action;
  const actionLabel = action?.label;
  const actionCallback = action?.onClick;

  const sonnerOptions: SonnerToastOptions = {
    id: normalizedId,
    description: descriptionNode,
    duration,
    action:
      action && actionLabel && actionCallback
        ? {
            label: actionLabel,
            onClick: () => {
              actionCallback();
            },
          }
        : undefined,
  };

  switch (variant) {
    case "success":
      sonnerToast.success(primaryText, sonnerOptions);
      break;
    case "warning":
      sonnerToast.warning(primaryText, sonnerOptions);
      break;
    case "error":
      sonnerToast.error(primaryText, sonnerOptions);
      break;
    case "info":
    default:
      sonnerToast.info(primaryText, sonnerOptions);
      break;
  }

  return normalizedId;
}

function dismissToast(id: string): void {
  if (!id.trim()) {
    return;
  }

  sonnerToast.dismiss(id);
}

function clearToasts(): void {
  sonnerToast.dismiss();
}

// eslint-disable-next-line react-refresh/only-export-components
export const toast = {
  show: (variant: ToastVariant, message: string, options?: ToastOptions) =>
    showToast(variant, message, options),
  info: (message: string, options?: ToastOptions) =>
    showToast("info", message, options),
  success: (message: string, options?: ToastOptions) =>
    showToast("success", message, options),
  warning: (message: string, options?: ToastOptions) =>
    showToast("warning", message, options),
  error: (message: string, options?: ToastOptions) =>
    showToast("error", message, options),
  dismiss: dismissToast,
  clear: clearToasts,
};

export default function ToastRegion() {
  return (
    <Toaster
      theme="light"
      position="bottom-right"
      visibleToasts={MAX_VISIBLE_TOASTS}
      closeButton
      containerAriaLabel="Notifikasi aplikasi"
      toastOptions={{
        classNames: {
          toast:
            "cn-toast font-sans! rounded-xl! border! border-solid! p-3.5! shadow-lg! items-start! gap-3!",
          title: "wrap-break-word text-sm! font-semibold! leading-snug!",
          description:
            "wrap-break-word text-sm! leading-relaxed! text-inherit! opacity-90!",
          icon: "mt-0.5! shrink-0!",
          actionButton:
            "min-h-10! cursor-pointer! rounded-lg! border! border-solid! px-3! py-1.5! text-xs! font-semibold! transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800",
          closeButton:
            "border! border-solid! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800",
          info: "border-dark-khaki-300! bg-white! text-dark-khaki-950! [&_[data-icon]]:text-golden-orange-800! [&_[data-button]]:border-dark-khaki-300! [&_[data-button]]:bg-dark-khaki-50! [&_[data-button]]:text-dark-khaki-950! [&_[data-button]]:hover:bg-dark-khaki-100! [&_[data-close-button]]:border-dark-khaki-200! [&_[data-close-button]]:bg-white! [&_[data-close-button]]:text-dark-khaki-800!",
          success:
            "border-emerald-300! bg-emerald-50! text-emerald-950! [&_[data-icon]]:text-emerald-800! [&_[data-button]]:border-emerald-300! [&_[data-button]]:bg-white! [&_[data-button]]:text-emerald-950! [&_[data-button]]:hover:bg-emerald-100! [&_[data-close-button]]:border-emerald-200! [&_[data-close-button]]:bg-emerald-50! [&_[data-close-button]]:text-emerald-800!",
          warning:
            "border-golden-orange-300! bg-golden-orange-50! text-golden-orange-950! [&_[data-icon]]:text-golden-orange-800! [&_[data-button]]:border-golden-orange-300! [&_[data-button]]:bg-white! [&_[data-button]]:text-golden-orange-950! [&_[data-button]]:hover:bg-golden-orange-100! [&_[data-close-button]]:border-golden-orange-200! [&_[data-close-button]]:bg-golden-orange-50! [&_[data-close-button]]:text-golden-orange-900!",
          error:
            "border-red-300! bg-red-50! text-red-950! [&_[data-icon]]:text-red-800! [&_[data-button]]:border-red-300! [&_[data-button]]:bg-white! [&_[data-button]]:text-red-950! [&_[data-button]]:hover:bg-red-100! [&_[data-close-button]]:border-red-200! [&_[data-close-button]]:bg-red-50! [&_[data-close-button]]:text-red-800!",
        },
      }}
    />
  );
}
