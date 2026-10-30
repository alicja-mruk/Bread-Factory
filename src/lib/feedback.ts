import { create } from 'zustand';

import { t } from '@/i18n';

export type ToastKind = 'error' | 'success' | 'info';

export type Toast = { id: number; kind: ToastKind; title: string; message?: string };

export type ConfirmRequest = {
  title: string;
  message: string;
  confirmLabel: string;
  resolve: (confirmed: boolean) => void;
};

type FeedbackState = {
  toasts: Toast[];
  dialog: ConfirmRequest | null;
  push: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
  openDialog: (request: ConfirmRequest) => void;
  closeDialog: (confirmed: boolean) => void;
};

let nextId = 1;

export const useFeedback = create<FeedbackState>((set, get) => ({
  toasts: [],
  dialog: null,
  push: (toast) => set((s) => ({ toasts: [...s.toasts.slice(-2), { ...toast, id: nextId++ }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  openDialog: (request) => {
    // Only one dialog at a time: a pending one is treated as cancelled.
    get().dialog?.resolve(false);
    set({ dialog: request });
  },
  closeDialog: (confirmed) => {
    get().dialog?.resolve(confirmed);
    set({ dialog: null });
  },
}));

/** Shows a toast. Works anywhere (also outside React), on every platform. */
export function notify(title: string, message?: string, kind: ToastKind = 'error') {
  useFeedback.getState().push({ kind, title, message });
}

/** Shows an in-app confirmation dialog; resolves true when the user confirms. */
export function confirm(title: string, message: string, confirmLabel = t('common.ok')): Promise<boolean> {
  return new Promise((resolve) => useFeedback.getState().openDialog({ title, message, confirmLabel, resolve }));
}
