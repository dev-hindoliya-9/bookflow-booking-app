import { Link } from './Shared';

const features = [
  {
    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    title: 'Pick a service',
    text: 'Guests choose from your menu of offerings, each with its own duration and price.',
  },
  {
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    title: 'Grab a time slot',
    text: 'A live calendar and slot picker means no back-and-forth emails to find a time.',
  },
  {
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    title: 'Confirmed instantly',
    text: 'Bookings land in your dashboard in real time. Cancel or review them any time.',
  },
];

export default function Landing({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-20 bg-stone-50/80 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-xl font-semibold tracking-tight">Book Flow</span>
          </div>
          <button
            onClick={onEnter}
            className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
          >
            Owner dashboard
          </button>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            Scheduling, minus the friction
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] max-w-3xl mx-auto">
            Booking pages your guests actually enjoy using
          </h1>
          <p className="mt-6 text-lg text-stone-600 max-w-xl mx-auto leading-relaxed">
            Share your services, let people pick a time that works, and watch
            every appointment organize itself.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="book"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-600 text-white font-semibold shadow-sm shadow-teal-600/20 hover:bg-teal-700 hover:shadow-md transition-all"
            >
              Book an appointment
            </Link>
            <button
              onClick={onEnter}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white border border-stone-300 text-stone-700 font-semibold hover:bg-stone-100 hover:border-stone-400 transition-all"
            >
              I'm the owner
            </button>
          </div>

          <div className="mt-20 grid sm:grid-cols-3 gap-6 text-left">
            {features.map((f) => (
              <div
                key={f.title}
                className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center mb-4">
                  <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                  </svg>
                </div>
                <h3 className="font-semibold mb-1.5">{f.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-stone-500">
          <div className="flex items-center gap-2">
            <Logo small />
            <span>Book Flow</span>
          </div>
          <span>Scheduling made simple.</span>
        </div>
      </footer>
    </div>
  );
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <div
      className={`rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center ${
        small ? 'w-6 h-6' : 'w-8 h-8'
      }`}
    >
      <svg
        className={small ? 'w-3.5 h-3.5 text-white' : 'w-5 h-5 text-white'}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <path d="M4 17l4-8 4 5 3-4 5 7" />
      </svg>
    </div>
  );
}
