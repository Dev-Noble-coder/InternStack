"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/app/components/ui/dialog";

const tones = {
  danger: { icon: <AlertTriangle />, ring: "bg-error-100 text-error-500", button: "destructive" },
  warning: { icon: <AlertTriangle />, ring: "bg-warning-100 text-warning-500", button: "accent" },
  primary: { icon: <HelpCircle />, ring: "bg-brand-50 text-brand", button: "default" },
  success: { icon: <CheckCircle2 />, ring: "bg-success-100 text-success-500", button: "default" },
  failure: { icon: <XCircle />, ring: "bg-error-100 text-error-500", button: "default" },
} as const;

type Tone = keyof typeof tones;

/** The centered icon + title + message layout shared by the dialogs below. */
function StatusDialog({
  open,
  onClose,
  tone,
  title,
  message,
  children,
}: {
  open: boolean;
  onClose: () => void;
  tone: Tone;
  title: string;
  message: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent size="sm" className="items-center px-6 pt-8 pb-6 text-center">
        <div
          className={cn(
            "mb-4 flex size-14 items-center justify-center rounded-2xl [&_svg]:size-6",
            tones[tone].ring,
          )}
        >
          {tones[tone].icon}
        </div>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="mt-2 type-body-sm text-fg-body">{message}</DialogDescription>
        <div className="mt-6 flex w-full flex-col-reverse gap-2 sm:flex-row">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

/** Asks before doing something; `variant="danger"` for anything destructive. */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  isLoading = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "primary";
  isLoading?: boolean;
}) {
  return (
    <StatusDialog open={isOpen} onClose={onClose} tone={variant} title={title} message={description}>
      <Button variant="outline" className="flex-1" onClick={onClose} disabled={isLoading}>
        {cancelLabel}
      </Button>
      <Button
        variant={tones[variant].button}
        className="flex-1"
        onClick={onConfirm}
        loading={isLoading}
      >
        {confirmLabel}
      </Button>
    </StatusDialog>
  );
}

export function SuccessModal({
  isOpen,
  onClose,
  title,
  message,
  actionLabel = "Done",
  onAction,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <StatusDialog open={isOpen} onClose={onClose} tone="success" title={title} message={message}>
      <Button className="flex-1" onClick={onAction ?? onClose}>
        {actionLabel}
      </Button>
    </StatusDialog>
  );
}

export function FailureModal({
  isOpen,
  onClose,
  title = "Something went wrong",
  message,
  errorCode,
  retryLabel = "Try again",
  onRetry,
}: {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: ReactNode;
  errorCode?: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <StatusDialog
      open={isOpen}
      onClose={onClose}
      tone="failure"
      title={title}
      message={
        <>
          {message}
          {errorCode && (
            <span className="mt-3 block rounded-lg bg-surface-2 px-2 py-1 font-mono type-caption text-fg-caption">
              {errorCode}
            </span>
          )}
        </>
      }
    >
      <Button variant="outline" className="flex-1" onClick={onClose}>
        Close
      </Button>
      {onRetry && (
        <Button className="flex-1" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </StatusDialog>
  );
}
