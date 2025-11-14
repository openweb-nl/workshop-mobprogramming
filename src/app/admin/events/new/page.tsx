import EventForm from "../_components/EventForm";

export const dynamic = 'force-dynamic';

export default async function NewEventPage() {
  const enabled = (process.env.NEXT_PUBLIC_ENABLE_ADMIN || '').toLowerCase() === 'true';
  if (!enabled) {
    return (
      <main className="grid gap-4">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-foreground/80">Admin features are disabled. Set NEXT_PUBLIC_ENABLE_ADMIN=true to enable the admin interface in development.</p>
      </main>
    );
  }
  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-semibold">New event</h1>
      <EventForm mode="create" />
    </main>
  );
}
