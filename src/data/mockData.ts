export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  durationMinutes: number;
}

export interface AppointmentItem {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  startTime: string;
  endTime: string;
  status: "CONFIRMED" | "PENDING";
}

export const PROFESSIONAL_MOCK = {
  name: "Camila Andrade",
  role: "Lash Designer • Extensão de Cílios",
  slug: "camila-cilios",
  bio: "Realçando seu olhar com naturalidade e técnica. Atendimento com hora marcada.",
  avatarUrl:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
  portfolio: [
    "https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=400&q=80",
  ],
};

export const SERVICES_MOCK: ServiceItem[] = [
  {
    id: "1",
    name: "Volume Brasileiro",
    description: "Fios em formato Y que garantem volume leve e ótima retenção.",
    priceCents: 15000,
    durationMinutes: 150,
  },
  {
    id: "2",
    name: "Fio a Fio Clássico",
    description: "Efeito rímel super natural, ideal para o dia a dia.",
    priceCents: 12000,
    durationMinutes: 120,
  },
  {
    id: "3",
    name: "Manutenção (até 21 dias)",
    description: "Reposição dos fios e higienização completa.",
    priceCents: 9000,
    durationMinutes: 90,
  },
];

export const WEEK_DAYS_MOCK = [
  { dayName: "Seg", dayNumber: 14, date: "2026-12-14", hasBookings: true },
  { dayName: "Ter", dayNumber: 15, date: "2026-12-15", hasBookings: true },
  { dayName: "Qua", dayNumber: 16, date: "2026-12-16", hasBookings: true },
  { dayName: "Qui", dayNumber: 17, date: "2026-12-17", hasBookings: false },
  { dayName: "Sex", dayNumber: 18, date: "2026-12-18", hasBookings: true },
  { dayName: "Sáb", dayNumber: 19, date: "2026-12-19", hasBookings: true },
  { dayName: "Dom", dayNumber: 20, date: "2026-12-20", hasBookings: false },
];

export const AVAILABLE_SLOTS_MOCK = ["09:00", "11:30", "14:30", "17:00"];

export const APPOINTMENTS_MOCK: AppointmentItem[] = [
  {
    id: "a1",
    clientName: "Mariana Costa",
    clientPhone: "5521999991111",
    serviceName: "Volume Brasileiro",
    startTime: "09:00",
    endTime: "11:30",
    status: "CONFIRMED",
  },
  {
    id: "a2",
    clientName: "Juliana Ribeiro",
    clientPhone: "5521999992222",
    serviceName: "Manutenção (até 21 dias)",
    startTime: "13:30",
    endTime: "15:00",
    status: "CONFIRMED",
  },
  {
    id: "a3",
    clientName: "Beatriz Almeida",
    clientPhone: "5521999993333",
    serviceName: "Fio a Fio Clássico",
    startTime: "15:30",
    endTime: "17:30",
    status: "CONFIRMED",
  },
];
