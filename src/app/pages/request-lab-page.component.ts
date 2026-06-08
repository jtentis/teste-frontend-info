import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../core/api.service';
import { ApiMethod } from '../core/api.types';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-request-lab-page',
  standalone: true,
  imports: [FormsModule, JsonPipe],
  template: `
    <section class="h-full overflow-hidden p-6 md:p-8">
      <h1 class="page-title">Laboratório de requests</h1>
      <p class="mt-2 muted">Executor manual de requests autenticadas para qualquer rota do backend.</p>

      <div class="mt-8 grid h-[calc(100%-6.5rem)] min-h-0 gap-4 xl:grid-cols-[420px_1fr]">
        <aside class="soft-panel min-h-0 overflow-auto p-5">
          <div class="space-y-3">
            <select class="field" [ngModel]="method()" (ngModelChange)="method.set($event)">
              @for (item of methods; track item) {
                <option [value]="item">{{ item }}</option>
              }
            </select>
            <input class="field" placeholder="/vehicles" [ngModel]="path()" (ngModelChange)="path.set($event)" />
            <textarea
              class="field min-h-40"
              placeholder='{"name":"Volvo"}'
              [ngModel]="body()"
              (ngModelChange)="body.set($event)"
            ></textarea>
            <textarea
              class="field min-h-28"
              placeholder='{"X-Test":"1"}'
              [ngModel]="headers()"
              (ngModelChange)="headers.set($event)"
            ></textarea>
            <button class="btn btn-primary w-full" type="button" (click)="send()">Enviar request</button>
          </div>
        </aside>

        <article class="soft-panel min-h-0 overflow-auto p-5">
          <h2 class="text-lg font-semibold">Resposta</h2>
          @if (response()) {
            <div class="mt-4 space-y-3">
              <pre class="overflow-auto rounded-2xl bg-slate-50 p-4 text-xs">{{ response() | json }}</pre>
            </div>
          } @else {
            <p class="mt-4 text-sm text-slate-500">Execute uma request para inspecionar retorno e comportamento.</p>
          }
        </article>
      </div>
    </section>
  `,
})
export class RequestLabPageComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  protected readonly methods: ApiMethod[] = ['GET', 'POST', 'PATCH', 'DELETE'];
  protected readonly method = signal<ApiMethod>('GET');
  protected readonly path = signal('/health');
  protected readonly body = signal('{}');
  protected readonly headers = signal('{}');
  protected readonly response = signal<unknown | null>(null);

  protected async send(): Promise<void> {
    try {
      const parsedBody = this.parseJson(this.body());
      const parsedHeaders = this.parseJson(this.headers()) as Record<string, string>;
      const result = await this.api.send(
        this.method(),
        this.path(),
        this.method() === 'GET' || this.method() === 'DELETE' ? undefined : parsedBody,
        parsedHeaders,
      );
      this.response.set(result);
      this.toast.success('Request concluída.');
    } catch (error) {
      this.response.set({
        error: error instanceof Error ? error.message : 'Falha na request.',
      });
      this.toast.error('Falha na request.');
    }
  }

  private parseJson(value: string): unknown {
    const trimmed = value.trim();
    return trimmed ? JSON.parse(trimmed) : {};
  }
}
