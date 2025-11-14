import Link from 'next/link';
import { api, type Event } from '../../lib/api';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  const enabled = (process.env.NEXT_PUBLIC_ENABLE_ADMIN || '').toLowerCase() === 'true';

  if (!enabled) {
    return (
      <main className="grid gap-4">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-foreground/80">
          Admin features are disabled. Set NEXT_PUBLIC_ENABLE_ADMIN=true to enable the admin interface in development.
        </p>
      </main>
    );
  }

  let events: Event[] = [];
  try {
    // No status filter returns all seeded events in the mock adapter
    events = await api.findEventsByStatus();
  } catch {
    // Ignore and render empty state with error message
  }

  return (
    <main className="grid gap-6">
      <header className="flex items-center justify-between">
        <h1 className="m-0 text-2xl font-semibold">Admin dashboard</h1>
        <div className="flex gap-2">
          <Link href="/events" className="rounded-md border border-border px-3 py-2 text-sm">View site</Link>
          <Link href="/admin/events/new" className="rounded-md bg-primary px-3 py-2 text-sm text-background hover:brightness-95">New event</Link>
        </div>
      </header>

      <section className="rounded-lg border border-border">
        <div className="border-b border-border p-3 text-sm text-foreground/70">Events overview</div>
        {events.length === 0 ? (
          <div className="p-4 text-foreground/80">No events yet.</div>
        ) : (
          <ul className="divide-y divide-border">
            {events.map((e) => (
              <li key={e.id} className="grid gap-1 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <div className="font-medium">{e.name}</div>
                  <div className="text-sm text-foreground/70">
                    {(e.startDate ? new Date(e.startDate).toLocaleString() : 'TBD')} • {e.status || 'UNKNOWN'}
                  </div>
                </div>
                <div className="flex gap-2 justify-start sm:justify-end">
                  <Link href={`/admin/events/${e.id}`} className="rounded-md border border-border px-3 py-1.5 text-sm">Edit</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
