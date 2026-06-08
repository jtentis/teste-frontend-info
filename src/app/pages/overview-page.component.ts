import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';

import { DomainService } from '../core/domain.service';
import { RequestLogService } from '../state/request-log.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [DatePipe],
  template: `
    <section class="h-full overflow-y-auto p-6 md:p-8">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 class="page-title">Visão geral</h1>
          <p class="mt-2 muted">Saúde da API, contexto da sessão, requests recentes e resumo da infraestrutura.</p>
        </div>
        <button class="btn" type="button" (click)="reload()">Atualizar</button>
      </div>

      <div class="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        @for (card of cards(); track card.label) {
          <article class="soft-panel p-4">
            <p class="text-sm text-slate-500">{{ card.label }}</p>
            <p class="mt-4 text-3xl font-semibold tracking-tight">{{ card.value }}</p>
            <p class="mt-2 text-sm text-slate-500">{{ card.detail }}</p>
          </article>
        }
      </div>

      <div class="mt-8 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <article class="soft-panel p-5">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-lg font-semibold">Requests recentes</h2>
            <span class="text-sm text-slate-500">{{ requestLog.entries().length }} registradas</span>
          </div>
          <div class="space-y-3">
            @for (entry of requestLog.entries().slice(0, 6); track entry.id) {
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <div class="flex flex-wrap items-center gap-3 text-sm">
                  <span class="font-semibold">{{ entry.method }}</span>
                  <span class="text-slate-500">{{ entry.url }}</span>
                  @if (entry.status) {
                    <span class="rounded-full border border-slate-200 px-2 py-0.5 text-xs">{{ entry.status }}</span>
                  }
                </div>
                <div class="mt-2 text-xs text-slate-500">
                  {{ entry.timestamp | date: 'short' }} • {{ entry.durationMs ?? 0 }} ms
                </div>
              </div>
            } @empty {
              <p class="text-sm text-slate-500">Nenhuma request ainda.</p>
            }
          </div>
        </article>

        <article class="soft-panel p-5">
          <h2 class="text-lg font-semibold">Prévia da infraestrutura</h2>
          <div class="mt-4 space-y-4 text-sm">
            <div>
              <p class="font-medium">Chaves do cache Redis</p>
              <p class="text-slate-500">{{ cachePreview() }}</p>
            </div>
            <div>
              <p class="font-medium">Último registro de auditoria</p>
              <p class="text-slate-500">{{ auditPreview() }}</p>
            </div>
            <div>
              <p class="font-medium">Último evento</p>
              <p class="text-slate-500">{{ eventPreview() }}</p>
            </div>
          </div>
        </article>
      </div>
    </section>
  `,
})
export class OverviewPageComponent {
  private readonly domain = inject(DomainService);
  protected readonly requestLog = inject(RequestLogService);
  private readonly toast = inject(ToastService);

  protected readonly health = signal<string>('Pendente');
  protected readonly cacheCount = signal<number | string>('Desconhecido');
  protected readonly auditCount = signal<number | string>('Desconhecido');
  protected readonly eventCount = signal<number | string>('Desconhecido');
  protected readonly cacheItems = signal<string[]>([]);
  protected readonly auditItems = signal<string[]>([]);
  protected readonly eventItems = signal<string[]>([]);

  protected readonly cards = computed(() => [
    { label: 'Saúde da API', value: this.health(), detail: 'Consulta em /health e disponibilidade do backend.' },
    { label: 'Cache de veículos', value: this.cacheCount(), detail: 'Evidência do Redis pelos endpoints de debug.' },
    { label: 'Auditoria', value: this.auditCount(), detail: 'Últimos registros persistidos no MongoDB.' },
    { label: 'Eventos', value: this.eventCount(), detail: 'Últimos eventos publicados no RabbitMQ.' },
  ]);

  protected readonly cachePreview = computed(
    () => this.cacheItems().slice(0, 2).join(', ') || 'Nenhum dado de cache carregado.',
  );
  protected readonly auditPreview = computed(() => this.auditItems()[0] ?? 'Nenhum dado de auditoria carregado.');
  protected readonly eventPreview = computed(() => this.eventItems()[0] ?? 'Nenhum dado de evento carregado.');

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    const [health, cache, audit, events] = await Promise.allSettled([
      this.domain.getHealth(),
      this.domain.getCacheState(),
      this.domain.getAuditTrail(),
      this.domain.getEvents(),
    ]);

    this.health.set(health.status === 'fulfilled' ? health.value.status : 'Offline');
    this.cacheCount.set(cache.status === 'fulfilled' ? cache.value.length : 'Indisponível');
    this.auditCount.set(audit.status === 'fulfilled' ? audit.value.length : 'Indisponível');
    this.eventCount.set(events.status === 'fulfilled' ? events.value.length : 'Indisponível');

    if (cache.status === 'fulfilled') {
      this.cacheItems.set(cache.value.map((item) => item.key));
    }

    if (audit.status === 'fulfilled') {
      this.auditItems.set(audit.value.map((item) => `${item.action} ${item.resource}`));
    }

    if (events.status === 'fulfilled') {
      this.eventItems.set(events.value.map((item) => item.routingKey));
    }

    if ([cache, audit, events].some((item) => item.status === 'rejected')) {
      this.toast.info('Um ou mais endpoints de debug estão indisponíveis.');
    }
  }
}
