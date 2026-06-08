import { DatePipe, JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

import { DomainService } from '../core/domain.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-infra-page',
  standalone: true,
  imports: [DatePipe, JsonPipe],
  template: `
    <section class="h-full overflow-y-auto p-6 md:p-8">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 class="page-title">Infraestrutura</h1>
          <p class="mt-2 muted">Painéis para cache Redis, auditoria no MongoDB e eventos no RabbitMQ.</p>
        </div>
        <div class="flex gap-3">
          <button class="btn" type="button" (click)="reload()">Atualizar</button>
          <button class="btn" type="button" (click)="clearCache()">Limpar cache</button>
        </div>
      </div>

      <div class="mt-8 grid gap-4 xl:grid-cols-3">
        <article class="soft-panel p-5">
          <h2 class="text-lg font-semibold">Cache Redis</h2>
          <div class="mt-4 space-y-3 text-sm">
            @for (item of cacheItems(); track item.key) {
              <div class="rounded-2xl border border-slate-200 bg-white p-3">
                <p class="font-medium">{{ item.key }}</p>
                <p class="text-slate-500">TTL: {{ item.ttl ?? 'n/a' }}</p>
                <p class="text-slate-500">{{ item.summary ?? item.kind ?? 'Sem resumo' }}</p>
              </div>
            } @empty {
              <p class="text-slate-500">Sem dados de cache ou endpoint indisponível.</p>
            }
          </div>
        </article>

        <article class="soft-panel p-5">
          <h2 class="text-lg font-semibold">Auditoria MongoDB</h2>
          <div class="mt-4 space-y-3 text-sm">
            @for (item of auditItems(); track item.resource + item.createdAt) {
              <div class="rounded-2xl border border-slate-200 bg-white p-3">
                <p class="font-medium">{{ item.action }} {{ item.resource }}</p>
                <p class="text-slate-500">Status: {{ item.status ?? 'n/a' }}</p>
                <p class="text-slate-500">{{ item.createdAt | date: 'short' }}</p>
              </div>
            } @empty {
              <p class="text-slate-500">Sem auditoria ou endpoint indisponível.</p>
            }
          </div>
        </article>

        <article class="soft-panel p-5">
          <h2 class="text-lg font-semibold">Eventos RabbitMQ</h2>
          <div class="mt-4 space-y-3 text-sm">
            @for (item of eventItems(); track item.id ?? item.routingKey + item.occurredAt) {
              <div class="rounded-2xl border border-slate-200 bg-white p-3">
                <p class="font-medium">{{ item.routingKey }}</p>
                <p class="text-slate-500">{{ item.occurredAt | date: 'short' }}</p>
                <p class="text-slate-500">Status: {{ item.status }}</p>
                <pre class="mt-2 overflow-auto rounded-xl bg-slate-50 p-2 text-xs">{{ item.payload | json }}</pre>
              </div>
            } @empty {
              <p class="text-slate-500">Sem eventos ou endpoint indisponível.</p>
            }
          </div>
        </article>
      </div>
    </section>
  `,
})
export class InfraPageComponent {
  private readonly domain = inject(DomainService);
  private readonly toast = inject(ToastService);

  protected readonly cacheItems = signal<any[]>([]);
  protected readonly auditItems = signal<any[]>([]);
  protected readonly eventItems = signal<any[]>([]);

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    const [cache, audit, events] = await Promise.allSettled([
      this.domain.getCacheState(),
      this.domain.getAuditTrail(),
      this.domain.getEvents(),
    ]);

    this.cacheItems.set(cache.status === 'fulfilled' ? cache.value : []);
    this.auditItems.set(audit.status === 'fulfilled' ? audit.value : []);
    this.eventItems.set(events.status === 'fulfilled' ? events.value : []);

    if ([cache, audit, events].some((entry) => entry.status === 'rejected')) {
      this.toast.info('Um ou mais endpoints de infraestrutura estão indisponíveis.');
    }
  }

  protected async clearCache(): Promise<void> {
    try {
      await this.domain.clearCache();
      this.toast.success('Solicitação de limpeza de cache enviada.');
      await this.reload();
    } catch {
      this.toast.error('Endpoint de limpeza de cache indisponível.');
    }
  }
}
