import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiConfigService } from '../state/api-config.service';
import { ApiMethod } from './api.types';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  public async get<T>(path: string): Promise<T> {
    return firstValueFrom(this.http.get<T>(this.buildUrl(path)));
  }

  public async post<T>(path: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.post<T>(this.buildUrl(path), body));
  }

  public async patch<T>(path: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.patch<T>(this.buildUrl(path), body));
  }

  public async delete<T>(path: string): Promise<T> {
    return firstValueFrom(this.http.delete<T>(this.buildUrl(path)));
  }

  public async send<T>(method: ApiMethod, path: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return firstValueFrom(
      this.http.request<T>(method, this.buildUrl(path), {
        body,
        headers: headers ? new HttpHeaders(headers) : undefined,
      }),
    );
  }

  private buildUrl(path: string): string {
    const normalizedBase = this.apiConfig.baseUrl().replace(/\/$/, '');
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${normalizedBase}${normalizedPath}`;
  }
}
