import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthStore } from '../state/auth.store';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="grid min-h-screen bg-slate-100 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="flex items-center px-8 py-10 lg:px-16">
        <div class="max-w-2xl">
          <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Acesso</p>
          <h1 class="page-title">Validador operacional do backend</h1>
          <p class="mt-3 max-w-xl text-base text-slate-600">
            Faça login com JWT para validar CRUDs, observar cache Redis, trilha MongoDB e eventos RabbitMQ.
          </p>
        </div>
      </div>

      <div class="flex items-center justify-center px-4 py-8 lg:px-8">
        <div class="panel w-full max-w-md p-8">
          <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Autenticação</p>
          <h1 class="page-title">Entrar</h1>
          <p class="mt-2 muted">Use o usuário do backend para liberar as rotas protegidas.</p>

          <div class="mt-8 space-y-4">
            <input class="field" placeholder="Nickname" [ngModel]="nickname()" (ngModelChange)="nickname.set($event)" />
            <input
              class="field"
              type="password"
              placeholder="Senha"
              [ngModel]="password()"
              (ngModelChange)="password.set($event)"
            />
            <button class="btn btn-primary w-full" type="button" (click)="submit()" [disabled]="loading()">
              {{ loading() ? 'Entrando...' : 'Entrar no console' }}
            </button>
            @if (error()) {
              <p class="text-sm text-rose-700">{{ error() }}</p>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class LoginPageComponent {
  private readonly authStore = inject(AuthStore);

  protected readonly nickname = signal('aivacol');
  protected readonly password = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      await this.authStore.login({
        nickname: this.nickname(),
        password: this.password(),
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Falha no login.');
    } finally {
      this.loading.set(false);
    }
  }
}
