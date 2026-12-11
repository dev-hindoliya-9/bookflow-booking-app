# Project memory

## Product intent & audience

- **Book Flow** — a Calendly-style appointment booking app with three surfaces:
  - Landing page: hero, pitch, feature cards; entry points for guests ("Book an appointment") and owner ("I'm the owner").
  - Public booking flow (4 steps with progress indicator): service selection → date/time slot picker (booked slots crossed out) → guest details (name, email, optional notes) → confirmation.
  - Owner dashboard: stats header (upcoming, total bookings, service count) + tabs for Bookings (guest details, all/upcoming/past filters, date/name sort, cancel) and Services (cards with add/delete; form for name, description, duration, price, accent color).
- Audiences: guests booking appointments (no auth) and an owner managing services/bookings.

## Brand personality & voice

- Clean, modern, professional SaaS tooling vibe; friendly but efficient copy.

## Visual design & UX direction

- Responsive, clean UI built with Tailwind CSS; cards and tab-based navigation.
- Stepper/progress indicator pattern for multi-step booking flow.
- Calendar-based date picker with time-slot grid; unavailable slots visually struck out.
- Accent color is a per-service attribute surfaced in UI.
- Stats cards row atop the dashboard for quick overview.

## Decisions, constraints & rationale

- Stack: React + Vite + Tailwind; icons via lucide-react (per `.bolt/prompt` global instructions).
- Data persisted in Supabase; schema has `services` and `bookings` tables (applied via migration).
- Simple hash-based navigation between landing, booking, and dashboard views.
- Seeded sample services (free Intro Call, paid Consultation and Coaching Session) so the booking page works on first visit; deletable from dashboard.
- Guest identity is form-entry only; owner access via dashboard link, no authentication yet.

## Open questions & assumptions

- No owner authentication — anyone with the dashboard link can manage bookings; real auth may be needed.
- Timezone handling for slots not yet addressed; presumably server/local single-timezone.
- No editing of existing services or rescheduling of bookings (only add/delete services, cancel bookings).
- No email/notification flow for guests after booking.