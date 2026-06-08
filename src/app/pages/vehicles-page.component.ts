import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Vehicle } from '../core/api.types';
import { DomainService } from '../core/domain.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-vehicles-page',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <section class="h-full overflow-hidden p-6 md:p-8">
      <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 class="page-title">Veículos</h1>
          <p class="mt-2 muted">CRUD principal e checagem de invalidação de cache, auditoria e eventos.</p>
        </div>
        <div class="grid gap-3 md:grid-cols-[minmax(280px,360px)_auto_auto]">
          <input
            class="field"
            placeholder="Filtrar por placa, chassi ou renavam"
            [ngModel]="filter()"
            (ngModelChange)="filter.set($event)"
          />
          <button class="btn" type="button" (click)="startCreate()">Novo</button>
          <button class="btn" type="button" (click)="reload()">Atualizar</button>
        </div>
      </div>

      <div class="mt-8 grid h-[calc(100%-7.5rem)] min-h-0 gap-4 xl:grid-cols-[1.45fr_0.75fr]">
        <article class="soft-panel min-h-0 overflow-auto">
          <table class="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead class="sticky top-0 z-10 text-slate-600">
              <tr>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Placa</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Modelo</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Ano</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Atualizado</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (vehicle of filteredVehicles(); track vehicle.id) {
                <tr class="bg-white">
                  <td class="border-b border-slate-100 px-4 py-3 font-medium">{{ vehicle.license_plate }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ vehicle.model?.brand?.name }} / {{ vehicle.model?.name }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ vehicle.year }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ vehicle.updated_at | date: 'short' }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">
                    <div class="flex justify-end gap-2">
                      <button class="btn" type="button" (click)="edit(vehicle)">Editar</button>
                      <button class="btn btn-danger" type="button" (click)="remove(vehicle)">Excluir</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td class="px-4 py-10 text-center text-slate-500" colspan="5">Nenhum veículo carregado.</td>
                </tr>
              }
            </tbody>
          </table>
        </article>

        <aside class="min-h-0 space-y-4 overflow-auto pr-1">
          <article class="soft-panel p-5">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-semibold">{{ editingId() ? 'Editar veículo' : 'Novo veículo' }}</h2>
              @if (editingId()) {
                <button class="text-sm text-slate-500" type="button" (click)="resetForm()">Limpar</button>
              }
            </div>

            <div class="mt-4 space-y-3">
              <input class="field" placeholder="Placa" [ngModel]="form.license_plate()" (ngModelChange)="form.license_plate.set($event)" />
              <input class="field" placeholder="Chassi" [ngModel]="form.chassis()" (ngModelChange)="form.chassis.set($event)" />
              <input class="field" placeholder="Renavam" [ngModel]="form.renavam()" (ngModelChange)="form.renavam.set($event)" />
              <input class="field" type="number" placeholder="Ano" [ngModel]="form.year()" (ngModelChange)="form.year.set($event)" />

              <select class="field" [ngModel]="form.model_id()" (ngModelChange)="form.model_id.set($event)">
                <option value="">Selecione o modelo</option>
                @for (model of models(); track model.id) {
                  <option [value]="model.id">{{ model.brand?.name }} / {{ model.name }}</option>
                }
              </select>

              <button class="btn btn-primary w-full" type="button" (click)="save()">
                {{ editingId() ? 'Salvar alterações' : 'Criar veículo' }}
              </button>
            </div>
          </article>

          <article class="soft-panel p-5">
            <h2 class="text-lg font-semibold">Evidências de validação</h2>
            <div class="mt-4 space-y-3 text-sm text-slate-600">
              <p>Cache: {{ evidence.cache }}</p>
              <p>Auditoria: {{ evidence.audit }}</p>
              <p>Evento: {{ evidence.event }}</p>
            </div>
          </article>
        </aside>
      </div>
    </section>
  `,
})
export class VehiclesPageComponent {
  private readonly domain = inject(DomainService);
  private readonly toast = inject(ToastService);

  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly models = signal<any[]>([]);
  protected readonly filter = signal('');
  protected readonly editingId = signal<string | null>(null);
  protected readonly evidence = {
    cache: 'Pendente',
    audit: 'Pendente',
    event: 'Pendente',
  };

  protected readonly form = {
    license_plate: signal(''),
    chassis: signal(''),
    renavam: signal(''),
    year: signal<number | null>(null),
    model_id: signal(''),
  };

  protected readonly filteredVehicles = computed(() => {
    const query = this.filter().trim().toLowerCase();
    if (!query) {
      return this.vehicles();
    }

    return this.vehicles().filter((vehicle) =>
      [vehicle.license_plate, vehicle.chassis, vehicle.renavam].some((field) =>
        field.toLowerCase().includes(query),
      ),
    );
  });

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    try {
      const [vehicles, models] = await Promise.all([
        this.domain.getVehicles(),
        this.domain.getModels(),
      ]);
      this.vehicles.set(vehicles);
      this.models.set(models);
      await this.refreshEvidence();
    } catch {
      this.toast.error('Falha ao carregar veículos.');
    }
  }

  protected startCreate(): void {
    this.resetForm();
  }

  protected edit(vehicle: Vehicle): void {
    this.editingId.set(vehicle.id);
    this.form.license_plate.set(vehicle.license_plate);
    this.form.chassis.set(vehicle.chassis);
    this.form.renavam.set(vehicle.renavam);
    this.form.year.set(vehicle.year);
    this.form.model_id.set(vehicle.model_id);
  }

  protected async save(): Promise<void> {
    const payload = {
      license_plate: this.form.license_plate(),
      chassis: this.form.chassis(),
      renavam: this.form.renavam(),
      year: Number(this.form.year()),
      model_id: this.form.model_id(),
    };

    try {
      if (this.editingId()) {
        await this.domain.updateVehicle(this.editingId()!, payload);
        this.toast.success('Veículo atualizado.');
      } else {
        await this.domain.createVehicle(payload);
        this.toast.success('Veículo criado.');
      }

      this.resetForm();
      await this.reload();
    } catch {
      this.toast.error('Falha ao salvar veículo.');
    }
  }

  protected async remove(vehicle: Vehicle): Promise<void> {
    const confirmed = window.confirm(`Excluir veículo ${vehicle.license_plate}?`);
    if (!confirmed) {
      return;
    }

    try {
      await this.domain.deleteVehicle(vehicle.id);
      this.toast.success('Veículo excluído.');
      await this.reload();
    } catch {
      this.toast.error('Falha ao excluir veículo.');
    }
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.form.license_plate.set('');
    this.form.chassis.set('');
    this.form.renavam.set('');
    this.form.year.set(null);
    this.form.model_id.set('');
  }

  private async refreshEvidence(): Promise<void> {
    const [cache, audit, events] = await Promise.allSettled([
      this.domain.getCacheState(),
      this.domain.getAuditTrail(),
      this.domain.getEvents(),
    ]);

    this.evidence.cache = cache.status === 'fulfilled' ? `${cache.value.length} chave(s)` : 'Indisponível';
    this.evidence.audit =
      audit.status === 'fulfilled' && audit.value[0]
        ? `${audit.value[0].action} ${audit.value[0].resource}`
        : 'Indisponível';
    this.evidence.event =
      events.status === 'fulfilled' && events.value[0]
        ? events.value[0].routingKey
        : 'Indisponível';
  }
}
