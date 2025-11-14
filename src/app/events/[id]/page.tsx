import SubscribeForm from './SubscribeForm';
import { api, type Event, type Subscription } from '../../../lib/api';
import { displayDateRange } from '../../../lib/format';
import Image from 'next/image';
import Badge from '../../../components/ui/Badge';
import Progress from '../../../components/ui/Progress';

// In some Next.js App Router versions with React 19, `params` can be a Promise.
// Define the shape accordingly so we can `await` it safely.
interface Params {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isFinite(num)) {
    return { title: 'Event' };
  }
  try {
    const ev = await api.getEventById(num);
    const date = ev.startDate ? new Date(ev.startDate).toLocaleString() : '';
    const loc = ev.location ? ` @ ${ev.location}` : '';
    const desc = [date, loc].filter(Boolean).join('');
    return {
      title: `${ev.name} · Event`,
      description: desc || undefined,
    };
  } catch {
    return { title: `Event ${id}` };
  }
}

export default async function EventDetailPage({ params }: Params) {
  const resolved = await params;
  const id = Number(resolved.id);
  if (!Number.isFinite(id)) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Event</h1>
        <div className="rounded-md border border-border bg-background p-4">Invalid event id.</div>
      </main>
    );
  }

  let event: Event | undefined;
  let subs: Subscription[] = [];
  try {
    [event, subs] = await Promise.all([api.getEventById(id), api.findSubscriptionsByEventId(id)]);
  } catch {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Event</h1>
        <div className="rounded-md border border-border bg-background p-4">Sorry, we could not load this event.</div>
      </main>
    );
  }

  if (!event) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Event</h1>
        <div className="rounded-md border border-border bg-background p-4">Event not found.</div>
      </main>
    );
  }

  const capacity = event.capacity ?? Infinity;
  const taken = subs.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const remaining = Number.isFinite(capacity) ? Math.max(0, (capacity as number) - taken) : Infinity;

  // Progress percentage (only when capacity is finite)
  const pct = Number.isFinite(capacity) ? Math.round((taken / (capacity as number)) * 100) : 0;

  return (
    <main className="grid gap-6">
      {/* Hero section — mega flashy fancy */}
      <section className="relative overflow-hidden rounded-xl border border-border">
        {/* Base cover image */}
        {event.photoUrl ? (
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={event.photoUrl}
              alt="Event cover"
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="aspect-[16/9] w-full bg-[color:var(--color-border)]" aria-hidden="true" />
        )}

        {/* Animated gradient wash across the hero */}
        <div
          className="pointer-events-none absolute inset-0 opacity-70 mix-blend-soft-light motion-safe:animate-bg-pan"
          style={{
            backgroundImage:
              'linear-gradient(60deg, rgba(99,102,241,0.25), rgba(167,139,250,0.25), rgba(236,72,153,0.2))',
            backgroundSize: '200% 200%'
          }}
          aria-hidden="true"
        />

        {/* Floating glow blobs for extra flair */}
        <div className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-primary/30 blur-3xl motion-safe:animate-blob" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-6 h-72 w-72 rounded-full bg-[rgb(59,130,246,0.28)] blur-3xl motion-safe:animate-blob" style={{ animationDelay: '2s' }} aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 bottom-0 h-60 w-60 -translate-x-1/2 rounded-full bg-[rgb(236,72,153,0.22)] blur-3xl motion-safe:animate-blob" style={{ animationDelay: '4s' }} aria-hidden="true" />

        {/* Subtle top-to-bottom vignette for text readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color:var(--color-bg)]/90 via-[color:var(--color-bg)]/20 to-transparent" aria-hidden="true" />

        {/* Title block — glass panel with accent ring */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <div className="relative inline-block max-w-full rounded-xl border border-border/60 bg-background/60 px-4 py-3 backdrop-blur-md">
            <div className="pointer-events-none absolute -inset-px rounded-xl opacity-60 [background:conic-gradient(from_180deg,transparent,theme(colors.primary)/40,transparent)] motion-safe:animate-spin-slow" aria-hidden="true" />
            <h1 className="relative z-10 m-0 text-3xl font-semibold tracking-tight drop-shadow-sm sm:text-4xl">
              {event.name}
            </h1>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-foreground/80">
            {(event.startDate || event.endDate) && (
              <Badge variant="outline">{displayDateRange(event.startDate, event.endDate)}</Badge>
            )}
            {event.location && <Badge variant="outline">{event.location}</Badge>}
            {event.format && <Badge variant="outline">{event.format.replace('_', ' ')}</Badge>}
            {event.status && <Badge variant="primary">{event.status}</Badge>}
          </div>
        </div>
      </section>

      {/* Main content + sidebar */}
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Content */}
        <article className="grid gap-4">
          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {event.tags.map((t) => (
                <Badge key={t.id} variant="primary">{t.name}</Badge>
              ))}
            </div>
          )}

          {Number.isFinite(capacity) && (
            <div className="rounded-lg border border-border p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-foreground/70">Capacity</span>
                <span className="font-medium">{taken}/{capacity}</span>
              </div>
              <Progress value={pct} />
              <div className="mt-2 text-sm text-foreground/80">Remaining: {remaining}</div>
            </div>
          )}

          <section className="prose max-w-none prose-invert:dark">
            <h2>About this event</h2>
            <p>
              Join us for an engaging session. This is placeholder copy for the mock phase — replace with a real
              description once the backend provides rich content. We will cover schedule highlights, speakers, and what to bring.
            </p>
          </section>
        </article>

        {/* Sidebar subscribe card */}
        <aside className="h-max rounded-lg border border-border p-4">
          <h2 className="mb-3 text-xl font-medium">Subscribe</h2>
          {remaining === 0 ? (
            <p className="text-foreground/80">This event is full.</p>
          ) : (
            <SubscribeForm eventId={id} remaining={Number.isFinite(remaining) ? (remaining as number) : 99} />
          )}
        </aside>
      </div>
    </main>
  );
}
