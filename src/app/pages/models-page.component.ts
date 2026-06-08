import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Brand, VehicleModel } from '../core/api.types';
import { DomainService } from '../core/domain.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-models-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="h-full overflow-hidden p-6 md:p-8">
      <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 class="page-title">Modelos</h1>
          <p class="mt-2 muted">CRUD dos modelos vinculados às marcas.</p>
        </div>
        <button class="btn" type="button" (click)="resetForm()">Novo modelo</button>
      </div>

      <div class="mt-8 grid h-[calc(100%-7.5rem)] min-h-0 gap-4 xl:grid-cols-[1fr_400px]">
        <article class="soft-panel min-h-0 overflow-auto">
          <table class="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead class="sticky top-0 z-10 text-slate-600">
              <tr>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Modelo</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Marca</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (model of models(); track model.id) {
                <tr class="bg-white">
                  <td class="border-b border-slate-100 px-4 py-3 font-medium">{{ model.name }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">{{ model.brand?.name }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">
                    <div class="flex justify-end gap-2">
                      <button class="btn" type="button" (click)="edit(model)">Editar</button>
                      <button class="btn btn-danger" type="button" (click)="remove(model)">Excluir</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td class="px-4 py-8 text-center text-slate-500" colspan="3">Nenhum modelo carregado.</td></tr>
              }
            </tbody>
          </table>
        </article>

        <aside class="soft-panel min-h-0 overflow-auto p-5">
          <h2 class="text-lg font-semibold">{{ editingId() ? 'Editar modelo' : 'Novo modelo' }}</h2>
          <div class="mt-4 space-y-3">
            <input class="field" placeholder="Nome do modelo" [ngModel]="name()" (ngModelChange)="name.set($event)" />
            <select class="field" [ngModel]="brandId()" (ngModelChange)="brandId.set($event)">
              <option value="">Selecione a marca</option>
              @for (brand of brands(); track brand.id) {
                <option [value]="brand.id">{{ brand.name }}</option>
              }
            </select>
            <button class="btn btn-primary w-full" type="button" (click)="save()">
              {{ editingId() ? 'Salvar alterações' : 'Criar modelo' }}
            </button>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class ModelsPageComponent {
  private readonly domain = inject(DomainService);
  private readonly toast = inject(ToastService);

  protected readonly models = signal<VehicleModel[]>([]);
  protected readonly brands = signal<Brand[]>([]);
  protected readonly editingId = signal<string | null>(null);
  protected readonly name = signal('');
  protected readonly brandId = signal('');

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    try {
      const [models, brands] = await Promise.all([this.domain.getModels(), this.domain.getBrands()]);
      this.models.set(models);
      this.brands.set(brands);
    } catch {
      this.toast.error('Falha ao carregar modelos.');
    }
  }

  protected edit(model: VehicleModel): void {
    this.editingId.set(model.id);
    this.name.set(model.name);
    this.brandId.set(model.brand_id);
  }

  protected async save(): Promise<void> {
    try {
      const payload = { name: this.name(), brand_id: this.brandId() };
      if (this.editingId()) {
        await this.domain.updateModel(this.editingId()!, payload);
        this.toast.success('Modelo atualizado.');
      } else {
        await this.domain.createModel(payload);
        this.toast.success('Modelo criado.');
      }

      this.resetForm();
      await this.reload();
    } catch {
      this.toast.error('Falha ao salvar modelo.');
    }
  }

  protected async remove(model: VehicleModel): Promise<void> {
    if (!window.confirm(`Excluir modelo ${model.name}?`)) {
      return;
    }

    try {
      await this.domain.deleteModel(model.id);
      this.toast.success('Modelo excluído.');
      await this.reload();
    } catch {
      this.toast.error('Falha ao excluir modelo.');
    }
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.name.set('');
    this.brandId.set('');
  }
}
