import { useEffect, useMemo, useState } from 'react';
import {
  supabase,
  Service,
  DEFAULT_SERVICES,
  mapServiceRow,
  formatDate,
  formatTime,
  formatDuration,
  formatPrice,
} from '@/lib/supabase';
import { BookingHeader } from './Shared';
import { ServiceCard } from './ServiceCard';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react';

type Step = 'service' | 'time' | 'details' | 'done';

const SLOT_START = 8 * 60; // 8:00 AM
const SLOT_END = 18 * 60; // 6:00 PM
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function minutesToTime(mins: number): string {
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}:00`;
}

export default function BookingPage({ onHome }: { onHome: () => void }) {
  const [step, setStep] = useState<Step>('service');
  const [services, setServices] = useState<Service[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [service, setService] = useState<Service | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('services').select('*').order('id', { ascending: true });
      if (!error && data && data.length > 0) {
        setServices(data.map((row, index) => mapServiceRow(row, index)));
        setUsingDefaults(false);
      } else {
        setServices(DEFAULT_SERVICES);
        setUsingDefaults(true);
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <BookingHeader step={step} onHome={onHome} />
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-10">
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
          </div>
        ) : step === 'service' ? (
          <StepService
            services={services}
            usingDefaults={usingDefaults}
            onSelect={(s) => {
              setService(s);
              setStep('time');
            }}
          />
        ) : step === 'time' && service ? (
          <StepTime
            service={service}
            onBack={() => setStep('service')}
            onConfirm={(date, time) => {
              sessionStorage.setItem('bf-slot', JSON.stringify({ date, time }));
              setStep('details');
            }}
          />
        ) : step === 'details' && service ? (
          <StepDetails
            service={service}
            onBack={() => setStep('time')}
            onDone={() => setStep('done')}
          />
        ) : step === 'done' ? (
          <StepDone onHome={onHome} onBookAgain={() => setStep('service')} />
        ) : null}
      </main>
    </div>
  );
}

function StepService({
  services,
  usingDefaults,
  onSelect,
}: {
  services: Service[];
  usingDefaults: boolean;
  onSelect: (s: Service) => void;
}) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">What would you like to book?</h1>
      <p className="mt-1.5 text-stone-600">
        {usingDefaults
          ? 'No services are published yet, so these default options are available.'
          : 'Choose a service to see available times.'}
      </p>
      <div className="mt-8 grid gap-4">
        {services.map((s) => (
          <ServiceCard key={s.id} service={s} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

function StepTime({
  service,
  onBack,
  onConfirm,
}: {
  service: Service;
  onBack: () => void;
  onConfirm: (date: string, time: string) => void;
}) {
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [slot, setSlot] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const monthDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = Array(startPad).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(month.getFullYear(), month.getMonth(), d));
    }
    return cells;
  }, [month]);

  const slots = useMemo(() => {
    if (!selectedDate) return [];
    const out: { value: string; label: string }[] = [];
    for (let m = SLOT_START; m + service.duration_minutes <= SLOT_END; m += 30) {
      out.push({ value: minutesToTime(m), label: formatTime(minutesToTime(m)) });
    }
    return out;
  }, [selectedDate, service.duration_minutes]);

  useEffect(() => {
    if (!selectedDate) return;
    setChecking(true);
    setSlot(null);
    (async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('time_slot, status')
        .eq('booking_date', selectedDate)
        .eq('service_name', service.name);
      if (!error && data) {
        setTaken(
          new Set(
            data
              .filter((b: { status?: string }) => (b.status ?? '').toLowerCase() !== 'cancelled')
              .map((b: { time_slot?: string }) => b.time_slot ?? '')
              .filter(Boolean)
          )
        );
      } else {
        setTaken(new Set());
      }
      setChecking(false);
    })();
  }, [selectedDate, service.id]);

  const pickDate = (d: Date) => {
    setSelectedDate(toISODate(d));
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Change service
      </button>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Pick a date and time</h1>
      <p className="mt-1.5 text-stone-600">
        {service.name} · {formatDuration(service.duration_minutes)} ·{' '}
        {formatPrice(service.price_cents)}
      </p>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                disabled={month <= new Date(today.getFullYear(), today.getMonth(), 1)}
                className="p-1.5 rounded-lg hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-stone-400 mb-1">
            {DAYS.map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((d, i) => {
              if (!d) return <div key={`pad-${i}`} />;
              const iso = toISODate(d);
              const past = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
              const isSel = iso === selectedDate;
              return (
                <button
                  key={iso}
                  disabled={past}
                  onClick={() => pickDate(d)}
                  className={`h-9 rounded-lg text-sm font-medium transition-all ${
                    isSel
                      ? 'bg-teal-600 text-white shadow-sm'
                      : past
                        ? 'text-stone-300 cursor-not-allowed'
                        : 'text-stone-700 hover:bg-teal-50 hover:text-teal-700'
                  }`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-5">
          {!selectedDate ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center">
              <Clock className="w-8 h-8 text-stone-300 mb-3" />
              <p className="text-sm font-medium text-stone-600">Select a date first</p>
              <p className="mt-1 text-xs text-stone-400">Available times will appear here.</p>
            </div>
          ) : checking ? (
            <div className="h-full min-h-[240px] flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-teal-600 animate-spin" />
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-stone-800 mb-3">
                {formatDate(selectedDate)}
              </p>
              <div className="grid grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {slots.map((s) => {
                  const isTaken = taken.has(s.label) || taken.has(s.value.slice(0, 5));
                  const isSel = slot === s.value;
                  return (
                    <button
                      key={s.value}
                      disabled={isTaken}
                      onClick={() => setSlot(s.value)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        isSel
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : isTaken
                            ? 'bg-stone-50 text-stone-300 border-stone-100 line-through cursor-not-allowed'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-teal-500 hover:text-teal-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
              <button
                disabled={!slot}
                onClick={() => slot && selectedDate && onConfirm(selectedDate, slot)}
                className="mt-4 w-full py-3 rounded-xl bg-stone-900 text-white font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-800 transition-colors"
              >
                Continue
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StepDetails({
  service,
  onBack,
  onDone,
}: {
  service: Service;
  onBack: () => void;
  onDone: () => void;
}) {
  const raw = sessionStorage.getItem('bf-slot');
  const slotInfo = raw ? (JSON.parse(raw) as { date: string; time: string }) : null;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!slotInfo) {
    return (
      <div className="text-center py-16">
        <p className="text-stone-600">Something went wrong — please pick a time again.</p>
        <button onClick={onBack} className="mt-4 text-teal-600 font-medium hover:underline">
          Back to calendar
        </button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    setSubmitting(true);
    const { error: insertError } = await supabase.from('bookings').insert({
      customer_name: name.trim(),
      customer_email: email.trim(),
      service_name: service.name,
      booking_date: slotInfo.date,
      time_slot: formatTime(slotInfo.time),
      status: 'Pending',
    });
    setSubmitting(false);
    if (insertError) {
      setError('We could not save your booking. Please try again.');
      return;
    }
    sessionStorage.removeItem('bf-slot');
    onDone();
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Change time
      </button>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Almost done</h1>
      <p className="mt-1.5 text-stone-600">
        {service.name} · {formatDate(slotInfo.date)} at {formatTime(slotInfo.time)}
      </p>

      <form onSubmit={submit} className="mt-8 rounded-2xl bg-white border border-stone-200 p-6 space-y-5">
        <div>
          <label htmlFor="bf-name" className="block text-sm font-medium text-stone-700 mb-1.5">
            Full name
          </label>
          <input
            id="bf-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Cooper"
            className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow"
          />
        </div>
        <div>
          <label htmlFor="bf-email" className="block text-sm font-medium text-stone-700 mb-1.5">
            Email
          </label>
          <input
            id="bf-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@example.com"
            className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow"
          />
        </div>
        {error && (
          <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-teal-600 text-white font-semibold shadow-sm shadow-teal-600/20 hover:bg-teal-700 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'Confirming…' : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}

function StepDone({ onHome, onBookAgain }: { onHome: () => void; onBookAgain: () => void }) {
  return (
    <div className="text-center py-16">
      <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-6">
        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Request received</h1>
      <p className="mt-2 text-stone-600 max-w-md mx-auto">
        Your booking is saved with status Pending. The owner can review it from the dashboard.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onBookAgain}
          className="px-6 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-colors"
        >
          Book another
        </button>
        <button
          onClick={onHome}
          className="px-6 py-3 rounded-xl bg-white border border-stone-300 text-stone-700 font-semibold hover:bg-stone-100 transition-colors"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
