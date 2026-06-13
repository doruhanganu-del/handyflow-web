"use client";

import type { ReactNode } from "react";

/** Reusable confirmation modal that explains an action and its consequences. */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Renunță",
  onConfirm,
  onCancel,
  danger = false,
  confirmDisabled = false,
  loading = false,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  confirmDisabled?: boolean;
  loading?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onCancel} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-xl"
      >
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        <div className="text-sm text-gray-600 dark:text-gray-300 mt-3 mb-6 space-y-3">{children}</div>
        <div className="flex flex-wrap gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled || loading}
            className={`min-h-[44px] px-5 rounded-xl text-white font-semibold disabled:opacity-50 transition-colors ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Se procesează…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
