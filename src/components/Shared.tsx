import { ReactNode } from 'react';
import { Calendar, LayoutDashboard } from 'lucide-react';
import { Logo } from './Landing';

export function Link({
  to,
  children,
  className,
}: {
  to: 'book' | 'dashboard';
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={`#${to}`} className={className}>
      {children}
    </a>
  );
}

const steps: Record<string, { label: string; icon: ReactNode }> = {
  service: { label: 'Service', icon: <LayoutDashboard className="w-4 h-4" /> },
  time: { label: 'Date & time', icon: <Calendar className="w-4 h-4" /> },
  details: { label: 'Your details', icon: <Calendar className="w-4 h-4" /> },
  done: { label: 'Pending', icon: <Calendar className="w-4 h-4" /> },
};

export function BookingHeader({
  step,
  onHome,
}: {
  step: keyof typeof steps;
  onHome: () => void;
}) {
  const order = ['service', 'time', 'details', 'done'];
  const current = order.indexOf(step);
  return (
    <header className="border-b border-stone-200 bg-white sticky top-0 z-20">
      <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
        <button onClick={onHome} className="flex items-center gap-2 group">
          <Logo small />
          <span className="text-lg font-semibold tracking-tight group-hover:text-teal-700 transition-colors">
            Book Flow
          </span>
        </button>
        <div className="flex items-center gap-1.5">
          {order.map((s, i) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-2 h-2 rounded-full transition-colors ${
                  i < current
                    ? 'bg-teal-500'
                    : i === current
                      ? 'bg-teal-600 ring-4 ring-teal-100'
                      : 'bg-stone-200'
                }`}
              />
              {i < order.length - 1 && (
                <div
                  className={`w-6 sm:w-10 h-0.5 ${i < current ? 'bg-teal-500' : 'bg-stone-200'}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 pb-3 sm:hidden">
        <span className="text-xs font-medium text-stone-500">
          Step {current + 1} of 4 — {steps[step].label}
        </span>
      </div>
    </header>
  );
}
