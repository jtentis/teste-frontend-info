import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { DomainService } from '../core/domain.service';
import { LoginPayload, LoginResponse } from '../core/api.types';
import { ToastService } from './toast.service';

const STORAGE_KEY = 'fleet-validator-session';

type SessionState = {
  token: string;
  user: LoginResponse['user'];
};

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly router = inject(Router);
  private readonly domain = inject(DomainService);
  private readonly toastService = inject(ToastService);

  private readonly session = signal<SessionState | null>(this.readInitialState());

  public readonly token = computed(() => this.session()?.token ?? '');
  public readonly currentUser = computed(() => this.session()?.user ?? null);
  public readonly isAuthenticated = computed(() => Boolean(this.session()?.token));
  public readonly displayName = computed(() => this.currentUser()?.name ?? 'Anonymous');

  public async login(payload: LoginPayload): Promise<void> {
    const response = await this.domain.login(payload);
    const nextState: SessionState = {
      token: response.access_token,
      user: response.user,
    };

    this.session.set(nextState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    this.toastService.success('Autenticado com sucesso.');
    await this.router.navigate(['/overview']);
  }

  public clearSession(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
  }

  public logout(): void {
    this.clearSession();
    this.toastService.info('Sessão encerrada.');
    void this.router.navigate(['/login']);
  }

  private readInitialState(): SessionState | null {
    const rawValue = localStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return null;
    }

    try {
      return JSON.parse(rawValue) as SessionState;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
