import { Injectable, computed, signal } from '@angular/core';

export type ToastTone = 'success' | 'error' | 'info';

export type ToastMessage = {
  id: string;
  tone: ToastTone;
  text: string;
};

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastsSignal = signal<ToastMessage[]>([]);
  public readonly toasts = computed(() => this.toastsSignal());

  public success(text: string): void {
    this.push('success', text);
  }

  public error(text: string): void {
    this.push('error', text);
  }

  public info(text: string): void {
    this.push('info', text);
  }

  public dismiss(id: string): void {
    this.toastsSignal.update((items) => items.filter((item) => item.id !== id));
  }

  private push(tone: ToastTone, text: string): void {
    const id = crypto.randomUUID();
    this.toastsSignal.update((items) => [...items, { id, tone, text }]);
    window.setTimeout(() => this.dismiss(id), 3200);
  }
}
