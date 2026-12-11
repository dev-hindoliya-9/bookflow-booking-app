import { useEffect, useMemo, useState } from 'react';
import {
  supabase,
  Service,
  Booking,
  mapServiceRow,
  formatPrice,
  formatDuration,
  formatTime,
  formatDate,
} from '@/lib/supabase';
import { Logo } from './Landing';
import {
  CalendarDays,
  Clock,
  LayoutGrid,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

type Tab = 'bookings' | 'services';

type BookingWithService = Booking & { services?: { name?: string; color?: string } };

function guestName(booking: Booking): string {
  return booking.customer_name || booking.guest_name || 'Guest';
}

function guestEmail(booking: Booking): string {
  return booking.customer_email || booking.guest_email || '';
}

function serviceLabel(booking: BookingWithService): string {
  return booking.service_name || booking.services?.name || 'Service';
}

function slotLabel(booking: Booking): string {
  const slot = booking.time_slot || booking.start_time || '';
  if (!slot) return '';
  if (/[ap]m/i.test(slot)) return slot;
  return formatTime(slot.length === 5 ? `${slot}:00` : slot);
}

function isCancelled(status: string): boolean {
  return status.toLowerCase() === 'cancelled';
}

export default function Dashboard({ onHome }: { onHome: () => void }) {
  const [tab, setTab] = useState<Tab>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [sort, setSort] = useState<SortKey>('date');
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  const load = async () => {
    const [bRes, sRes] = await Promise.all([
      supabase.from('bookings').select('*').order('booking_date', { ascending: true }),
      supabase.from('services').select('*').order('id', { ascending: true }),
    ]);
    if (bRes.data) setBookings(bRes.data as unknown as Booking[]);
    if (sRes.data) setServices(sRes.data.map((row, index) => mapServiceRow(row, index)));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const visible = useMemo(() => {
    let list = [...bookings];
    if (filter === 'upcoming') {
      list = list.filter((b) => b.booking_date >= today && !isCancelled(b.status));
    }
    if (filter === 'past') {
      list = list.filter((b) => b.booking_date < today || isCancelled(b.status));
    }
    list.sort((a, b) =>
      sort === 'date'
        ? `${a.booking_date} ${a.time_slot || a.start_time || ''}`.localeCompare(
            `${b.booking_date} ${b.time_slot || b.start_time || ''}`
          )
        : guestName(a).localeCompare(guestName(b))
    );
    return list;
  }, [bookings, filter, sort, today]);

  const stats = useMemo(
    () => ({
      upcoming: bookings.filter((b) => b.booking_date >= today && !isCancelled(b.status)).length,
      total: bookings.length,
      services: services.length,
    }),
    [bookings, services, today]
  );

  const cancelBooking = async (id: string) => {
    await supabase.from('bookings').update({ status: 'Cancelled' }).eq('id', id);
    load();
  };

  const deleteService = async (id: string) => {
    await supabase.from('services').delete().eq('id', id);
    load();
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={onHome} className="flex items-center gap-2 group">
            <Logo small />
            <span className="text-lg font-semibold tracking-tight group-hover:text-teal-700 transition-colors">
              Book Flow
            </span>
          </button>
          <div className="flex items-center gap-2">
            {tab === 'services' ? (
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add service
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-3 gap-4 mb-8">
          <StatCard icon={<CalendarDays className="w-4 h-4" />} label="Upcoming" value={stats.upcoming} />
          <StatCard icon={<Clock className="w-4 h-4" />} label="Total bookings" value={stats.total} />
          <StatCard icon={<LayoutGrid className="w-4 h-4" />} label="Services" value={stats.services} />
        </div>

        <div className="flex gap-2 border-b border-stone-200 mb-6">
          <TabButton active={tab === 'bookings'} onClick={() => setTab('bookings')} icon={<CalendarDays className="w-4 h-4" />}>
            Bookings
          </TabButton>
          <TabButton active={tab === 'services'} onClick={() => setTab('services')} icon={<LayoutGrid className="w-4 h-4" />}>
            Services
          </TabButton>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
          </div>
        ) : tab === 'bookings' ? (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className="flex rounded-xl bg-stone-100 p-1">
                {(['all', 'upcoming', 'past'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                      filter === f ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="ml-auto text-sm rounded-xl border border-stone-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="date">Sort by date</option>
                <option value="name">Sort by name</option>
              </select>
            </div>
            {visible.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
                <CalendarDays className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <p className="font-medium text-stone-700">No bookings here yet</p>
                <p className="mt-1 text-sm text-stone-500">
                  New bookings from your booking page will show up instantly.
                </p>
              </div>
            ) : (
              <div className="grid gap-3">
                {visible.map((b) => {
                  const withService = b as BookingWithService;
                  return (
                    <BookingRow
                      key={b.id}
                      booking={b}
                      color={withService.services?.color}
                      serviceName={serviceLabel(withService)}
                      onCancel={cancelBooking}
                    />
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            {services.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
                <LayoutGrid className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <p className="font-medium text-stone-700">No services yet</p>
                <p className="mt-1 text-sm text-stone-500">
                  Add your first service so guests can start booking.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add service
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((s) => (
                  <ServiceAdminCard key={s.id} service={s} onDelete={deleteService} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {showForm && (
        <ServiceForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-stone-500">{label}</p>
        <p className="text-lg font-bold text-stone-900">{value}</p>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors ${
        active
          ? 'border-teal-600 text-teal-700'
          : 'border-transparent text-stone-500 hover:text-stone-800'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

type SortKey = 'date' | 'name';

function barFor(color?: string): string {
  return barMap[color ?? 'teal'] ?? barMap.teal;
}

const barMap: Record<string, string> = {
  teal: 'from-teal-500 to-emerald-500',
  amber: 'from-amber-400 to-orange-500',
  sky: 'from-sky-500 to-cyan-500',
  rose: 'from-rose-500 to-pink-500',
  emerald: 'from-emerald-500 to-green-600',
};

function BookingRow({
  booking,
  serviceName,
  color,
  onCancel,
}: {
  booking: Booking;
  serviceName: string;
  color?: string;
  onCancel: (id: string) => void;
}) {
  const cancelled = isCancelled(booking.status);
  const pending = booking.status.toLowerCase() === 'pending';
  return (
    <div
      className={`rounded-2xl bg-white border p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${
        cancelled ? 'border-stone-200 opacity-60' : 'border-stone-200 hover:shadow-md'
      }`}
    >
      <div className={`w-1.5 self-stretch rounded-full bg-gradient-to-b ${barFor(color)} hidden sm:block`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-stone-900 truncate">{guestName(booking)}</p>
          {pending && (
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium">
              Pending
            </span>
          )}
          {cancelled && (
            <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
              Cancelled
            </span>
          )}
        </div>
        <p className="text-sm text-stone-500 truncate">{guestEmail(booking)}</p>
        {booking.guest_notes && (
          <p className="mt-1 text-sm text-stone-600 italic line-clamp-2">"{booking.guest_notes}"</p>
        )}
      </div>
      <div className="sm:text-right sm:w-56">
        <p className="text-sm font-medium text-stone-800">{serviceName}</p>
        <p className="text-sm text-stone-500">
          {formatDate(booking.booking_date)} · {slotLabel(booking)}
        </p>
      </div>
      {!cancelled && (
        <button
          onClick={() => onCancel(booking.id)}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <X className="w-3.5 h-3.5" /> Cancel
        </button>
      )}
    </div>
  );
}

function ServiceAdminCard({ service, onDelete }: { service: Service; onDelete: (id: string) => void }) {
  return (
    <div className="rounded-2xl bg-white border border-stone-200 p-5 flex flex-col hover:shadow-md transition-all">
      <div className={`h-1.5 w-10 rounded-full bg-gradient-to-r ${barFor(service.color)} mb-3`} />
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-stone-900">{service.name}</h3>
        <span className="text-sm font-semibold text-teal-700 shrink-0">{formatPrice(service.price_cents)}</span>
      </div>
      {service.description && (
        <p className="mt-1 text-sm text-stone-500 leading-relaxed flex-1">{service.description}</p>
      )}
      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
          <Clock className="w-3.5 h-3.5" /> {formatDuration(service.duration_minutes)}
        </span>
        <button
          onClick={() => onDelete(service.id)}
          title="Delete service"
          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

const colorChoices = [
  { value: 'teal', label: 'Teal', cls: 'from-teal-500 to-emerald-500' },
  { value: 'amber', label: 'Amber', cls: 'from-amber-400 to-orange-500' },
  { value: 'sky', label: 'Sky', cls: 'from-sky-500 to-cyan-500' },
  { value: 'rose', label: 'Rose', cls: 'from-rose-500 to-pink-500' },
  { value: 'emerald', label: 'Emerald', cls: 'from-emerald-500 to-green-600' },
];

function ServiceForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState('');
  const [color, setColor] = useState('teal');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please give the service a name.');
      return;
    }
    setSaving(true);
    const priceDollars = Math.max(0, parseFloat(price || '0') || 0);
    const { error: insertError } = await supabase.from('services').insert({
      name: name.trim(),
      duration,
      price: priceDollars,
    });
    setSaving(false);
    if (insertError) {
      setError('Could not save the service. Please try again.');
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold tracking-tight">Add a service</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="svc-name" className="block text-sm font-medium text-stone-700 mb-1.5">
              Service name
            </label>
            <input
              id="svc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 30-minute consultation"
              className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <div>
            <label htmlFor="svc-desc" className="block text-sm font-medium text-stone-700 mb-1.5">
              Description <span className="text-stone-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="svc-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What will you cover in this session?"
              className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="svc-duration" className="block text-sm font-medium text-stone-700 mb-1.5">
                Duration
              </label>
              <select
                id="svc-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {[15, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {formatDuration(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="svc-price" className="block text-sm font-medium text-stone-700 mb-1.5">
                Price (USD) <span className="text-stone-400 font-normal">0 = free</span>
              </label>
              <input
                id="svc-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
          </div>
          <div>
            <span className="block text-sm font-medium text-stone-700 mb-2">Accent color</span>
            <div className="flex gap-2.5">
              {colorChoices.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  title={c.label}
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${c.cls} transition-all ${
                    color === c.value ? 'ring-2 ring-offset-2 ring-stone-800 scale-105' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Saving…' : 'Save service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
