import EventForm from "../_components/EventForm";
import { api } from "../../../../lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function EditEventPage({ params }: Params) {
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
  const num = Number(id);
  if (!Number.isFinite(num)) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Edit event</h1>
        <div className="rounded-md border border-border bg-background p-4">Invalid event id.</div>
      </main>
    );
  }

  let ev: Awaited<ReturnType<typeof api.getEventById>> | null = null;
  let failed = false;
  try {
    ev = await api.getEventById(num);
  } catch {
    failed = true;
  }

  if (failed || !ev) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-2">Edit event</h1>
        <div className="rounded-md border border-border bg-background p-4">Event not found.</div>
      </main>
    );
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-semibold">Edit: {ev.name}</h1>
      <EventForm mode="edit" initial={ev} />
    </main>
  );
}
