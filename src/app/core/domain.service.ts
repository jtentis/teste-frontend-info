import { Injectable, inject } from '@angular/core';

import {
  Brand,
  DebugAuditItem,
  DebugCacheItem,
  DebugEventItem,
  HealthResponse,
  LoginPayload,
  LoginResponse,
  UserEntity,
  Vehicle,
  VehicleModel,
} from './api.types';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class DomainService {
  private readonly api = inject(ApiService);

  public login(payload: LoginPayload): Promise<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', payload);
  }

  public getHealth(): Promise<HealthResponse> {
    return this.api.get<HealthResponse>('/health');
  }

  public getVehicles(): Promise<Vehicle[]> {
    return this.api.get<Vehicle[]>('/vehicles');
  }

  public getVehicle(id: string): Promise<Vehicle> {
    return this.api.get<Vehicle>(`/vehicles/${id}`);
  }

  public createVehicle(payload: Partial<Vehicle>): Promise<Vehicle> {
    return this.api.post<Vehicle>('/vehicles', payload);
  }

  public updateVehicle(id: string, payload: Partial<Vehicle>): Promise<Vehicle> {
    return this.api.patch<Vehicle>(`/vehicles/${id}`, payload);
  }

  public deleteVehicle(id: string): Promise<void> {
    return this.api.delete<void>(`/vehicles/${id}`);
  }

  public getBrands(): Promise<Brand[]> {
    return this.api.get<Brand[]>('/brands');
  }

  public createBrand(payload: Pick<Brand, 'name'>): Promise<Brand> {
    return this.api.post<Brand>('/brands', payload);
  }

  public updateBrand(id: string, payload: Pick<Brand, 'name'>): Promise<Brand> {
    return this.api.patch<Brand>(`/brands/${id}`, payload);
  }

  public deleteBrand(id: string): Promise<void> {
    return this.api.delete<void>(`/brands/${id}`);
  }

  public getModels(): Promise<VehicleModel[]> {
    return this.api.get<VehicleModel[]>('/vehicle-models');
  }

  public createModel(payload: Pick<VehicleModel, 'name' | 'brand_id'>): Promise<VehicleModel> {
    return this.api.post<VehicleModel>('/vehicle-models', payload);
  }

  public updateModel(id: string, payload: Pick<VehicleModel, 'name' | 'brand_id'>): Promise<VehicleModel> {
    return this.api.patch<VehicleModel>(`/vehicle-models/${id}`, payload);
  }

  public deleteModel(id: string): Promise<void> {
    return this.api.delete<void>(`/vehicle-models/${id}`);
  }

  public getUsers(): Promise<UserEntity[]> {
    return this.api.get<UserEntity[]>('/users');
  }

  public getUser(id: string): Promise<UserEntity> {
    return this.api.get<UserEntity>(`/users/${id}`);
  }

  public createUser(payload: { nickname: string; name: string; email: string; password: string }): Promise<UserEntity> {
    return this.api.post<UserEntity>('/users', payload);
  }

  public updateUser(
    id: string,
    payload: Partial<{ nickname: string; name: string; email: string; password: string }>,
  ): Promise<UserEntity> {
    return this.api.patch<UserEntity>(`/users/${id}`, payload);
  }

  public getCacheState(): Promise<DebugCacheItem[]> {
    return this.api.get<DebugCacheItem[]>('/debug/cache');
  }

  public clearCache(): Promise<{ message: string }> {
    return this.api.post<{ message: string }>('/debug/cache/clear', {});
  }

  public getAuditTrail(): Promise<DebugAuditItem[]> {
    return this.api.get<DebugAuditItem[]>('/debug/audit');
  }

  public getEvents(): Promise<DebugEventItem[]> {
    return this.api.get<DebugEventItem[]>('/debug/events');
  }
}
