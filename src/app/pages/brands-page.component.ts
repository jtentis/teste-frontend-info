import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Brand } from '../core/api.types';
import { DomainService } from '../core/domain.service';
import { ToastService } from '../state/toast.service';

@Component({
  selector: 'app-brands-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="h-full overflow-hidden p-6 md:p-8">
      <div class="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 class="page-title">Marcas</h1>
          <p class="mt-2 muted">CRUD de apoio para as marcas de veículos.</p>
        </div>
        <div class="grid gap-3 md:grid-cols-[minmax(260px,360px)_auto]">
          <input class="field" placeholder="Filtrar marcas" [ngModel]="filter()" (ngModelChange)="filter.set($event)" />
          <button class="btn" type="button" (click)="resetForm()">Nova</button>
        </div>
      </div>

      <div class="mt-8 grid h-[calc(100%-7.5rem)] min-h-0 gap-4 xl:grid-cols-[1fr_380px]">
        <article class="soft-panel min-h-0 overflow-auto">
          <table class="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead class="sticky top-0 z-10 text-slate-600">
              <tr>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3">Nome</th>
                <th class="border-b border-slate-200 bg-slate-100 px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (brand of filteredBrands(); track brand.id) {
                <tr class="bg-white">
                  <td class="border-b border-slate-100 px-4 py-3 font-medium">{{ brand.name }}</td>
                  <td class="border-b border-slate-100 px-4 py-3">
                    <div class="flex justify-end gap-2">
                      <button class="btn" type="button" (click)="edit(brand)">Editar</button>
                      <button class="btn btn-danger" type="button" (click)="remove(brand)">Excluir</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td class="px-4 py-8 text-center text-slate-500" colspan="2">Nenhuma marca carregada.</td></tr>
              }
            </tbody>
          </table>
        </article>

        <aside class="soft-panel min-h-0 overflow-auto p-5">
          <h2 class="text-lg font-semibold">{{ editingId() ? 'Editar marca' : 'Nova marca' }}</h2>
          <div class="mt-4 space-y-3">
            <input class="field" placeholder="Nome da marca" [ngModel]="name()" (ngModelChange)="name.set($event)" />
            <button class="btn btn-primary w-full" type="button" (click)="save()">
              {{ editingId() ? 'Salvar alterações' : 'Criar marca' }}
            </button>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class BrandsPageComponent {
  private readonly domain = inject(DomainService);
  private readonly toast = inject(ToastService);

  protected readonly brands = signal<Brand[]>([]);
  protected readonly filter = signal('');
  protected readonly editingId = signal<string | null>(null);
  protected readonly name = signal('');

  protected readonly filteredBrands = computed(() => {
    const query = this.filter().trim().toLowerCase();
    return this.brands().filter((brand) => brand.name.toLowerCase().includes(query));
  });

  public constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    try {
      this.brands.set(await this.domain.getBrands());
    } catch {
      this.toast.error('Falha ao carregar marcas.');
    }
  }

  protected edit(brand: Brand): void {
    this.editingId.set(brand.id);
    this.name.set(brand.name);
  }

  protected async save(): Promise<void> {
    try {
      if (this.editingId()) {
        await this.domain.updateBrand(this.editingId()!, { name: this.name() });
        this.toast.success('Marca atualizada.');
      } else {
        await this.domain.createBrand({ name: this.name() });
        this.toast.success('Marca criada.');
      }

      this.resetForm();
      await this.reload();
    } catch {
      this.toast.error('Falha ao salvar marca.');
    }
  }

  protected async remove(brand: Brand): Promise<void> {
    if (!window.confirm(`Excluir marca ${brand.name}?`)) {
      return;
    }

    try {
      await this.domain.deleteBrand(brand.id);
      this.toast.success('Marca excluída.');
      await this.reload();
    } catch {
      this.toast.error('Falha ao excluir marca.');
    }
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.name.set('');
  }
}
