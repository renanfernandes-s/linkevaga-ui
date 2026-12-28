const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export interface ServiceItem {
  id: string;
  category: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
}

export interface ProfessionalProfile {
  name: string;
  slug: string;
  bio: string | null;
  services: ServiceItem[];
}

export interface WorkingHour {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakStart: string | null;
  breakEnd: string | null;
  active: boolean;
}

export interface AppointmentPayload {
  serviceId: string;
  appointmentDate: string;
  startTime: string;
  clientName: string;
  clientPhone: string;
}

export interface ServiceItemPayload {
  category: string;
  name: string;
  description?: string;
  durationMinutes: number;
  priceCents: number;
  active?: boolean;
}

export interface AppointmentItem {
  id: string;
  serviceId: string;
  serviceName: string;
  appointmentDate: string;
  startTime: string;
  clientName: string;
  clientPhone: string;
  status: string;
  endTime?: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || `Erro na requisição (${response.status})`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// --- ROTAS PÚBLICAS (Agendamento do Cliente) ---
export const publicApi = {
  getProfile: (slug: string) =>
    request<ProfessionalProfile>(`/public/${slug}`),

  getAvailability: (slug: string, serviceId: string, date: string) =>
    request<string[]>(`/public/${slug}/availability?serviceId=${serviceId}&date=${date}`),

  createAppointment: (slug: string, payload: AppointmentPayload) =>
    request(`/public/${slug}/appointments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

// --- ROTAS ADMIN (Painel do Profissional) ---
export const adminApi = {
  listServices: (slug: string) =>
    request<ServiceItem[]>(`/admin/${slug}/services`),

  createService: (slug: string, payload: ServiceItemPayload) =>
    request<ServiceItem>(`/admin/${slug}/services`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateService: (slug: string, serviceId: string, payload: ServiceItemPayload) =>
    request<ServiceItem>(`/admin/${slug}/services/${serviceId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deactivateService: (slug: string, serviceId: string) =>
    request<void>(`/admin/${slug}/services/${serviceId}`, {
      method: 'DELETE',
    }),

  getWorkingHours: (slug: string) =>
    request<WorkingHour[]>(`/admin/${slug}/working-hours`),

  getAppointments: (slug: string, date: string) =>
    request<AppointmentItem[]>(`/admin/${slug}/appointments?date=${encodeURIComponent(date)}`),

  saveWorkingHours: (slug: string, hours: WorkingHour[]) =>
    request<WorkingHour[]>(`/admin/${slug}/working-hours`, {
      method: 'PUT',
      body: JSON.stringify(hours),
    }),
};
// --- UTILITÁRIOS ---
export function groupServicesByCategory(services: ServiceItem[]) {
  return services.reduce<Record<string, ServiceItem[]>>((acc, item) => {
    const cat = item.category || 'Geral';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});
}