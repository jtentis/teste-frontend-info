import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'fleet-validator-base-url';
const DEFAULT_BASE_URL = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  private readonly internalBaseUrl = signal(this.readInitialValue());

  public readonly baseUrl = this.internalBaseUrl.asReadonly();

  public setBaseUrl(value: string): void {
    const normalized = value.trim() || DEFAULT_BASE_URL;
    localStorage.setItem(STORAGE_KEY, normalized);
    this.internalBaseUrl.set(normalized);
  }

  private readInitialValue(): string {
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_BASE_URL;
  }
}
