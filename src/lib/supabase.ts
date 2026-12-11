export { supabase } from '../supabaseClient.js';

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface Booking {
  id: string;
  service_id?: string;
  guest_name?: string;
  guest_email?: string;
  guest_notes?: string | null;
  customer_name?: string;
  customer_email?: string;
  service_name?: string;
  booking_date: string;
  start_time?: string;
  time_slot?: string;
  status: string;
  created_at: string;
}

const SERVICE_COLORS = ['teal', 'amber', 'sky', 'rose', 'emerald'];

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 'default-intro',
    name: 'Intro Call',
    description: 'A short call to see if we are a good fit.',
    duration_minutes: 30,
    price_cents: 0,
    color: 'teal',
    sort_order: 0,
    created_at: '',
  },
  {
    id: 'default-consultation',
    name: 'Consultation',
    description: 'A focused session on a specific question or project.',
    duration_minutes: 60,
    price_cents: 7500,
    color: 'amber',
    sort_order: 1,
    created_at: '',
  },
  {
    id: 'default-coaching',
    name: 'Coaching Session',
    description: 'Ongoing coaching to work through a goal together.',
    duration_minutes: 60,
    price_cents: 12000,
    color: 'sky',
    sort_order: 2,
    created_at: '',
  },
];

type ServiceRow = {
  id?: string | number;
  name?: string;
  description?: string | null;
  duration?: number | string | null;
  duration_minutes?: number | null;
  price?: number | string | null;
  price_cents?: number | null;
  color?: string | null;
  sort_order?: number | null;
  created_at?: string;
};

function toMinutes(value: number | string | null | undefined): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = parseInt(value, 10);
    if (Number.isFinite(n)) return n;
  }
  return 30;
}

function toCents(row: ServiceRow): number {
  if (typeof row.price_cents === 'number' && Number.isFinite(row.price_cents)) return row.price_cents;
  if (row.price == null || row.price === '') return 0;
  const n = typeof row.price === 'number' ? row.price : parseFloat(String(row.price).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function mapServiceRow(row: ServiceRow, index = 0): Service {
  return {
    id: String(row.id ?? `service-${index}`),
    name: row.name?.trim() || 'Service',
    description: row.description ?? null,
    duration_minutes: toMinutes(row.duration_minutes ?? row.duration),
    price_cents: toCents(row),
    color: row.color || SERVICE_COLORS[index % SERVICE_COLORS.length],
    sort_order: row.sort_order ?? index,
    created_at: row.created_at ?? '',
  };
}

export function formatPrice(cents: number): string {
  if (cents === 0) return 'Free';
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? 'AM' : 'PM';
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
