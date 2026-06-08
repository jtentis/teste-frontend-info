import { Injectable, computed, signal } from '@angular/core';

import { RequestLogEntry } from '../core/api.types';

@Injectable({ providedIn: 'root' })
export class RequestLogService {
  private readonly entriesSignal = signal<RequestLogEntry[]>([]);

  public readonly entries = computed(() => this.entriesSignal());

  public begin(
    seed: Pick<RequestLogEntry, 'method' | 'url' | 'requestBody'>,
  ): string {
    const entry: RequestLogEntry = {
      id: crypto.randomUUID(),
      method: seed.method,
      url: seed.url,
      requestBody: seed.requestBody,
      timestamp: new Date().toISOString(),
    };

    this.entriesSignal.update((current) => [entry, ...current].slice(0, 30));
    return entry.id;
  }

  public complete(id: string, patch: Partial<RequestLogEntry>): void {
    this.entriesSignal.update((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    );
  }
}
