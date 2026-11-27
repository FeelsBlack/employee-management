import { Injectable, signal } from '@angular/core';

export type NoticeTone = 'warning' | 'danger' | 'success' | 'info';

export interface NoticeItem {
  id: number;
  tone: NoticeTone;
  title: string;
  message: string;
}

const DEFAULT_DURATION_MS = 4500;
const MAX_VISIBLE_NOTICES = 3;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly itemsState = signal<NoticeItem[]>([]);

  readonly notices = this.itemsState.asReadonly();

  show(tone: NoticeTone, title: string, message: string, durationMs = DEFAULT_DURATION_MS): number {
    const id = this.nextId++;
    const nextNotice: NoticeItem = { id, tone, title, message };

    this.itemsState.update((current) => {
      const trimmed = current.slice(-(MAX_VISIBLE_NOTICES - 1));
      return [...trimmed, nextNotice];
    });

    this.scheduleDismiss(id, durationMs);
    return id;
  }

  showWarning(title: string, message: string): number {
    return this.show('warning', title, message);
  }

  showDanger(title: string, message: string): number {
    return this.show('danger', title, message);
  }

  showSuccess(title: string, message: string): number {
    return this.show('success', title, message);
  }

  pause(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  resume(id: number, remainingMs = 2500): void {
    if (this.itemsState().some((item) => item.id === id)) {
      this.scheduleDismiss(id, remainingMs);
    }
  }

  dismiss(id: number): void {
    this.pause(id);
    this.itemsState.update((current) => current.filter((item) => item.id !== id));
  }

  clearAll(): void {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
    this.itemsState.set([]);
  }

  private scheduleDismiss(id: number, durationMs: number): void {
    this.pause(id);
    const timer = setTimeout(() => {
      this.dismiss(id);
    }, durationMs);
    this.timers.set(id, timer);
  }
}
