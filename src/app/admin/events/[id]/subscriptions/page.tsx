import { api, type Event, type Subscription } from '../../../../../lib/api';
import SubscriptionsTable from '../../_components/SubscriptionsTable';

interface Params {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function EventSubscriptionsPage({ params }: Params) {
  const enabled = (process.env.NEXT_PUBLIC_ENABLE_ADMIN || '').toLowerCase() === 'true';
  if (!enabled) {
    return (
      <main className="grid gap-4">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-foreground/80">Admin features are disabled. Set NEXT_PUBLIC_ENABLE_ADMIN=true to enable the admin interface in development.</p>
      </main>
    );
  }

  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isFinite(eventId)) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Subscriptions</h1>
        <div className="rounded-md border border-border bg-background p-4">Invalid event id.</div>
      </main>
    );
  }

  let event: Event | null = null;
  let subs: Subscription[] = [];
  let failed = false;
  try {
    [event, subs] = await Promise.all([
      api.getEventById(eventId),
      api.findSubscriptionsByEventId(eventId),
    ]);
  } catch {
    failed = true;
  }

  if (failed || !event) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Subscriptions</h1>
        <div className="rounded-md border border-border bg-background p-4">Event or subscriptions could not be loaded.</div>
      </main>
    );
  }

  const capacity = event.capacity ?? Infinity;
  const taken = subs.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const remaining = Number.isFinite(capacity) ? Math.max(0, (capacity as number) - taken) : Infinity;

  return (
    <main className="grid gap-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold m-0">Subscriptions · {event.name}</h1>
      </header>

      <div className="rounded-lg border border-border">
        <div className="flex items-center justify-between border-b border-border p-3 text-sm text-foreground/70">
          <div>
            Total: {taken}{Number.isFinite(capacity) ? ` / ${capacity}` : ''} · Remaining: {Number.isFinite(remaining) ? remaining : '∞'}
          </div>
        </div>
        {subs.length === 0 ? (
          <div className="p-4 text-foreground/80">No subscriptions yet.</div>
        ) : (
          <SubscriptionsTable eventId={eventId} initial={subs} />
        )}
      </div>
    </main>
  );
}
