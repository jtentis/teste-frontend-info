import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { UserEntity } from '../core/api.types';
import { DomainService } from '../core/domain.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <section class="h-full overflow-hidden p-6 md:p-8">
      <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 class="page-title">Usuários</h1>
          <p class="mt-2 muted">Gestão de usuários e validação dos dados de autenticação.</p>
        </div>
        <button class="btn" type="button" (click)="resetForm()">Novo usuário</button>
      </div>

      <div class="mt-8 grid h-[calc(100%-7.5rem)] min-h-0 gap-4 xl:grid-cols-[1fr_430px]">
        <article class="soft-panel min-h-0 overflow-auto">
          <table class="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead class="sticky top-0 z-10 text-slate-600">
              <tr>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Nickname</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Nome</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">E-mail</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (user of users(); track user.id) {
                <tr class="bg-white">
                  <td class="border-b border-slate-100 px-4 py-3 font-medium">{{ user.nickname }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ user.name }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ user.email }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">
                    <div class="flex justify-end gap-2">
                      <button class="btn" type="button" (click)="view(user.id)">Detalhe</button>
                      <button class="btn" type="button" (click)="edit(user)">Editar</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td class="px-4 py-8 text-center text-slate-500" colspan="4">Nenhum usuário carregado.</td></tr>
              }
            </tbody>
          </table>
        </article>

        <aside class="min-h-0 space-y-4 overflow-auto pr-1">
          <article class="soft-panel p-5">
            <h2 class="text-lg font-semibold">{{ editingId() ? 'Editar usuário' : 'Novo usuário' }}</h2>
            <div class="mt-4 space-y-3">
              <input class="field" placeholder="Nickname" [ngModel]="form.nickname()" (ngModelChange)="form.nickname.set($event)" />
              <input class="field" placeholder="Nome" [ngModel]="form.name()" (ngModelChange)="form.name.set($event)" />
              <input class="field" placeholder="E-mail" [ngModel]="form.email()" (ngModelChange)="form.email.set($event)" />
              <input class="field" type="password" placeholder="Senha" [ngModel]="form.password()" (ngModelChange)="form.password.set($event)" />
              <button class="btn btn-primary w-full" type="button" (click)="save()">
                {{ editingId() ? 'Salvar alterações' : 'Criar usuário' }}
              </button>
            </div>
          </article>

          <article class="soft-panel p-5">
            <h2 class="text-lg font-semibold">Detalhe do usuário</h2>
            @if (selectedUser()) {
              <div class="mt-4 space-y-2 text-sm text-slate-600">
                <p><strong>ID:</strong> {{ selectedUser()?.id }}</p>
                <p><strong>Nickname:</strong> {{ selectedUser()?.nickname }}</p>
                <p><strong>Nome:</strong> {{ selectedUser()?.name }}</p>
                <p><strong>E-mail:</strong> {{ selectedUser()?.email }}</p>
                <p><strong>Atualizado:</strong> {{ selectedUser()?.updated_at | date: 'short' }}</p>
              </div>
            } @else {
              <p class="mt-4 text-sm text-slate-500">Selecione um detalhe na lista.</p>
            }
          </article>
        </aside>
      </div>
    </section>
  `,
})
export class UsersPageComponent {
  private readonly domain = inject(DomainService);
  private readonly toast = inject(ToastService);

  protected readonly users = signal<UserEntity[]>([]);
  protected readonly selectedUser = signal<UserEntity | null>(null);
  protected readonly editingId = signal<string | null>(null);
  protected readonly form = {
    nickname: signal(''),
    name: signal(''),
    email: signal(''),
    password: signal(''),
  };

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    try {
      this.users.set(await this.domain.getUsers());
    } catch {
      this.toast.error('Falha ao carregar usuários.');
    }
  }

  protected async view(id: string): Promise<void> {
    try {
      this.selectedUser.set(await this.domain.getUser(id));
    } catch {
      this.toast.error('Falha ao carregar detalhe do usuário.');
    }
  }

  protected edit(user: UserEntity): void {
    this.editingId.set(user.id);
    this.form.nickname.set(user.nickname);
    this.form.name.set(user.name);
    this.form.email.set(user.email);
    this.form.password.set('');
  }

  protected async save(): Promise<void> {
    try {
      if (this.editingId()) {
        await this.domain.updateUser(this.editingId()!, {
          nickname: this.form.nickname(),
          name: this.form.name(),
          email: this.form.email(),
          ...(this.form.password() ? { password: this.form.password() } : {}),
        });
        this.toast.success('Usuário atualizado.');
      } else {
        await this.domain.createUser({
          nickname: this.form.nickname(),
          name: this.form.name(),
          email: this.form.email(),
          password: this.form.password(),
        });
        this.toast.success('Usuário criado.');
      }

      this.resetForm();
      await this.reload();
    } catch {
      this.toast.error('Falha ao salvar usuário.');
    }
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.form.nickname.set('');
    this.form.name.set('');
    this.form.email.set('');
    this.form.password.set('');
  }
}
