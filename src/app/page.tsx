import Link from 'next/link';
import Image from 'next/image';
import { api, type Event } from '../lib/api';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { displayDateRange } from '../lib/format';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let events: Event[] = [];
  try {
    // Show a few upcoming PUBLIC events on the home page
    const all = await api.findEventsByStatus('PUBLIC');
    // Sort by startDate ascending when available
    events = [...all]
      .sort((a, b) => {
        const ta = a.startDate ? new Date(a.startDate).getTime() : Infinity;
        const tb = b.startDate ? new Date(b.startDate).getTime() : Infinity;
        return ta - tb;
      })
      .slice(0, 3);
  } catch {
    // ignore, render without featured events
  }

  return (
    <div className="grid gap-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl border border-border">
        {/* Decorative gradient background */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_20%_10%,rgba(99,102,241,0.25),transparent_60%),radial-gradient(50%_50%_at_80%_0%,rgba(167,139,250,0.25),transparent_55%)]" aria-hidden="true" />
        <div className="relative grid gap-6 p-6 sm:p-10 lg:p-14">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Meet. Learn. Build. Together.
            </h1>
            <p className="mt-3 text-lg text-foreground/80">
              Mob is a modern meetup platform for discovering and hosting events. Browse public events, RSVP in seconds, and grow your community.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/events"
                className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-sm text-background transition-colors hover:brightness-95 focus:outline-none focus-visible:ring-2 ring-primary"
              >
                Browse events
              </Link>
              <Link href="/events" className="rounded-md border border-border px-3 py-2 text-sm hover:bg-foreground/5 focus:outline-none focus-visible:ring-2 ring-primary">
                Explore upcoming
              </Link>
            </div>
          </div>

          {/* Stats / highlights */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border border-border p-4 text-center">
              <div className="text-2xl font-semibold">{new Date().getFullYear()}</div>
              <div className="text-sm text-foreground/70">Year of events</div>
            </div>
            <div className="rounded-lg border border-border p-4 text-center">
              <div className="text-2xl font-semibold">{events.length}</div>
              <div className="text-sm text-foreground/70">Featured now</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured events */}
      <section className="grid gap-4">
        <header className="flex items-end justify-between">
          <h2 className="m-0 text-2xl font-semibold">Upcoming events</h2>
          <Link href="/events" className="text-sm text-primary hover:underline">View all</Link>
        </header>

        {events.length === 0 ? (
          <div className="rounded-lg border border-border p-4 text-foreground/80">
            No featured events available right now. Check back soon or browse all events.
          </div>
        ) : (
          <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <li key={e.id} className="overflow-hidden rounded-lg border border-border transition-shadow hover:shadow">
                <div className="relative aspect-[16/9] w-full bg-[color:var(--color-border)]">
                  {e.photoUrl ? (
                    <Image
                      src={e.photoUrl}
                      alt="Event cover"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-3">
                  <h3 className="mb-1 text-lg font-medium">
                    <Link href={`/events/${e.id}`} className="hover:underline focus:outline-none focus-visible:ring-2 ring-primary rounded">
                      {e.name}
                    </Link>
                  </h3>
                  <p className="m-0 text-sm text-foreground/70">{e.location ?? 'TBA'}</p>
                  {(e.startDate || e.endDate) && (
                    <p className="mt-1 text-xs text-foreground/60">{displayDateRange(e.startDate, e.endDate)}</p>
                  )}
                  {(e.tags && e.tags.length > 0) || e.format || e.status ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {e.format && <Badge variant="outline">{e.format.replace('_', ' ')}</Badge>}
                      {e.status && <Badge variant="primary">{e.status}</Badge>}
                      {(e.tags || []).slice(0, 3).map((t) => (
                        <Badge key={t.id}>{t.name}</Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
