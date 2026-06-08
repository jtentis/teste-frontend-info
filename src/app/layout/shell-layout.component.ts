import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ApiConfigService } from '../state/api-config.service';
import { AuthStore } from '../state/auth.store';
import { ToastOutletComponent } from '../ui/toast-outlet.component';

type NavItem = {
  label: string;
  path: string;
  hint: string;
};

@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, RouterOutlet, ToastOutletComponent],
  template: `
    <div class="min-h-screen p-4">
      <div class="grid min-h-[calc(100vh-2rem)] gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside class="panel flex flex-col justify-between p-5">
          <div class="space-y-8">
            <div>
              <p class="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                Validador do Backend
              </p>
              <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Console da Frota</h1>
              <p class="mt-2 text-sm text-slate-500">
                Cliente Angular para validar endpoints e rastros de infraestrutura.
              </p>
            </div>

            <nav class="space-y-2">
              @for (item of navItems; track item.path) {
                <a
                  [routerLink]="item.path"
                  routerLinkActive="bg-slate-900 text-white border-slate-900"
                  class="block rounded-2xl border border-slate-200 px-4 py-3 transition hover:border-slate-300"
                >
                  <div class="font-medium">{{ item.label }}</div>
                  <div class="text-sm opacity-70">{{ item.hint }}</div>
                </a>
              }
            </nav>
          </div>

          <div class="soft-panel p-4 text-sm text-slate-600">
            Endpoints esperados de debug:
            <div class="mt-2 font-mono text-xs text-slate-500">
              /debug/cache<br />
              /debug/cache/clear<br />
              /debug/audit<br />
              /debug/events
            </div>
          </div>
        </aside>

        <main class="panel overflow-hidden">
          <header class="border-b border-slate-200 bg-slate-50/80 px-6 py-4">
            <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p class="text-sm font-medium text-slate-700">Usuário conectado</p>
                <p class="text-sm text-slate-500">{{ authStore.displayName() }}</p>
              </div>

              <div class="grid gap-3 md:grid-cols-[minmax(360px,540px)_auto] md:items-end">
                <label class="min-w-0">
                  <span class="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    URL base da API
                  </span>
                  <input
                    class="field"
                    [ngModel]="baseUrl()"
                    (ngModelChange)="apiConfig.setBaseUrl($event)"
                    placeholder="http://localhost:3000"
                  />
                </label>
                <button class="btn h-[46px] self-end" type="button" (click)="authStore.logout()">Sair</button>
              </div>
            </div>
          </header>

          <router-outlet />
        </main>
      </div>

      <app-toast-outlet />
    </div>
  `,
})
export class ShellLayoutComponent {
  protected readonly apiConfig = inject(ApiConfigService);
  protected readonly authStore = inject(AuthStore);
  protected readonly baseUrl = computed(() => this.apiConfig.baseUrl());
  protected readonly navItems: NavItem[] = [
    { label: 'Visão geral', path: '/overview', hint: 'Saúde e atividade recente' },
    { label: 'Veículos', path: '/vehicles', hint: 'CRUD principal e cache' },
    { label: 'Marcas', path: '/brands', hint: 'Dados de apoio' },
    { label: 'Modelos', path: '/models', hint: 'Vínculo marca-modelo' },
    { label: 'Usuários', path: '/users', hint: 'Gestão de acesso' },
    { label: 'Infra', path: '/infra', hint: 'Redis, MongoDB e RabbitMQ' },
    { label: 'Laboratório', path: '/request-lab', hint: 'Execução manual de requests' },
  ];
}
