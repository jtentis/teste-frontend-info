import { Component, inject } from '@angular/core';

import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-toast-outlet',
  standalone: true,
  template: `
    <div class="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
      @for (toast of toastService.toasts(); track toast.id) {
        <article
          class="pointer-events-auto rounded-2xl border px-4 py-3 shadow-lg"
          [class]="toneClass(toast.tone)"
        >
          <div class="flex items-start justify-between gap-4">
            <p class="text-sm font-medium">{{ toast.text }}</p>
            <button class="text-xs opacity-70" type="button" (click)="toastService.dismiss(toast.id)">Fechar</button>
          </div>
        </article>
      }
    </div>
  `,
})
export class ToastOutletComponent {
  protected readonly toastService = inject(ToastService);

  protected toneClass(tone: 'success' | 'error' | 'info'): string {
    return (
      {
        success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
        error: 'border-rose-200 bg-rose-50 text-rose-900',
        info: 'border-slate-200 bg-white text-slate-900',
      }[tone] ?? 'border-slate-200 bg-white text-slate-900'
    );
  }
}
