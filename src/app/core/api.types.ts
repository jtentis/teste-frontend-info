export type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export type RequestLogEntry = {
  id: string;
  method: ApiMethod;
  url: string;
  status?: number;
  ok?: boolean;
  timestamp: string;
  durationMs?: number;
  requestBody?: unknown;
  responseBody?: unknown;
  error?: string;
};

export type LoginPayload = {
  nickname: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  expires_in: number;
  user: {
    id: string;
    nickname: string;
    email: string;
    name: string;
  };
};

export type HealthResponse = {
  status: string;
  timestamp?: string;
  uptime?: number;
};

export type DebugCacheItem = {
  key: string;
  ttl?: number | null;
  kind?: string;
  summary?: string;
};

export type DebugAuditItem = {
  _id?: string;
  actorNickname?: string;
  action: string;
  resource: string;
  resourceId?: string;
  status?: string;
  createdAt?: string;
  metadata?: Record<string, unknown>;
};

export type DebugEventItem = {
  id?: string;
  routingKey: string;
  occurredAt?: string;
  payload?: unknown;
  status?: string;
};

export type Brand = {
  id: string;
  name: string;
  created_at?: string;
  updated_at?: string;
};

export type VehicleModel = {
  id: string;
  name: string;
  brand_id: string;
  brand?: Brand;
  created_at?: string;
  updated_at?: string;
};

export type Vehicle = {
  id: string;
  license_plate: string;
  chassis: string;
  renavam: string;
  year: number;
  model_id: string;
  model?: VehicleModel;
  created_at?: string;
  updated_at?: string;
};

export type UserEntity = {
  id: string;
  nickname: string;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
};
