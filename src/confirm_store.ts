import type { ConfirmOptions, ConfirmInput } from "./types";

type Listener = (alerts: ConfirmOptions[]) => void;

let confirms: ConfirmOptions[] = [];
let listeners = new Set<Listener>();

// Global lock - only ONE container can show alerts at a time
let activeContainerId: string | null = null;

export function setActiveContainer(id: string | null) {
  activeContainerId = id;
}

export function getActiveContainer(): string | null {
  return activeContainerId;
}

export async function addAlert(input: ConfirmInput): Promise<boolean | null> {
  if (input.id) {
    activeContainerId = input.id;
  }
  return new Promise((resolve) => {
    const alert: ConfirmOptions = {
      id: input.id || '',
      title: input.title || "Confirm",
      message: input.message,
      okText: input.okText,
      cancelText: input.cancelText,
      colorSchema: input.colorSchema,
      resolve
    };

    confirms = [...confirms, alert];

    if (confirms.length === 1) {
      emit();
    }
  });
}

export async function closeAlert(result: boolean | null) {
  const alert = confirms[0];
  if (!alert) return;

  // Resolve current alert
  alert.resolve(result);

  // Remove from queue
  confirms = confirms.slice(1);

  emit()
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  listener(confirms);
  return () => listeners.delete(listener);
}

export function emit() {
  listeners.forEach((listener) => listener(confirms));
}

let containerId: string

const EventListener = (e: PointerEvent) => {
  const containers = document.querySelectorAll('.null-confirm-container');
  if (containers.length === 0) return;

  let parentElement = e.view?.document.activeElement?.parentElement;
  let container = parentElement?.querySelector('.null-confirm-container');

  while (true) {
    if (container?.id) {
      break;
    }
    parentElement = parentElement?.parentElement;
    container = parentElement?.querySelector('.null-confirm-container');
  }

  if (container?.id) {
    containerId = container.id
  }
}

export async function getElement() {
  document.addEventListener('click', EventListener, { once: true })
  await new Promise<void>((resolve) => {
    setTimeout(() => {
      document.removeEventListener('click', EventListener)
      resolve()
    }, 0);
  })
  return containerId;
}