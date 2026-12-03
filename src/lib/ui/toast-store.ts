"use client";

import * as React from "react";

export interface ToastPayload {
  id: number;
  message: string;
  actionLabel?: string;
  href?: string;
  onAction?: () => void;
}

export interface ShowToastOptions {
  message: string;
  actionLabel?: string;
  href?: string;
  onAction?: () => void;
}

let currentToast: ToastPayload | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): ToastPayload | null {
  return currentToast;
}

function getServerSnapshot(): ToastPayload | null {
  return null;
}

export function showToast(options: ShowToastOptions) {
  currentToast = {
    id: nextId++,
    message: options.message,
    actionLabel: options.actionLabel,
    href: options.href,
    onAction: options.onAction,
  };
  notify();
}

export function dismissToast() {
  if (currentToast === null) return;
  currentToast = null;
  notify();
}

export function useToastState(): ToastPayload | null {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
