import { Service, formatPrice, formatDuration } from '@/lib/supabase';

const colorMap: Record<string, string> = {
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const barMap: Record<string, string> = {
  teal: 'from-teal-500 to-emerald-500',
  amber: 'from-amber-400 to-orange-500',
  sky: 'from-sky-500 to-cyan-500',
  rose: 'from-rose-500 to-pink-500',
  emerald: 'from-emerald-500 to-green-600',
};

export function ServiceCard({
  service,
  onSelect,
  selected,
}: {
  service: Service;
  onSelect: (s: Service) => void;
  selected?: boolean;
}) {
  const chip = colorMap[service.color] ?? colorMap.teal;
  const bar = barMap[service.color] ?? barMap.teal;
  return (
    <button
      onClick={() => onSelect(service)}
      className={`group w-full text-left rounded-2xl bg-white border-2 p-5 transition-all hover:shadow-lg hover:-translate-y-0.5 ${
        selected ? 'border-teal-600 shadow-lg shadow-teal-600/10' : 'border-stone-200'
      }`}
    >
      <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${bar} mb-4`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-stone-900 group-hover:text-teal-700 transition-colors">
            {service.name}
          </h3>
          {service.description && (
            <p className="mt-1 text-sm text-stone-500 leading-relaxed">
              {service.description}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold ${chip}`}
        >
          {formatPrice(service.price_cents)}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatDuration(service.duration_minutes)}
        </span>
        <span className="text-sm font-semibold text-teal-600 group-hover:translate-x-0.5 transition-transform">
          Select →
        </span>
      </div>
    </button>
  );
}
