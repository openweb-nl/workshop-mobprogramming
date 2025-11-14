import Link from 'next/link';
import Image from 'next/image';
import { api, type Event } from '../../lib/api';
import { displayDateRange } from '../../lib/format';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

export const dynamic = 'force-dynamic';

type SearchParams = Record<string, string | string[] | undefined>;
interface PageProps {
  searchParams: Promise<SearchParams>;
}

function parseCommaList(val?: string | string[]): string[] {
  if (!val) return [];
  const s = Array.isArray(val) ? val.join(',') : val;
  return s
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function includesText(e: Event, q: string): boolean {
  const hay = `${e.name ?? ''} ${e.location ?? ''}`.toLowerCase();
  return hay.includes(q.toLowerCase());
}

export async function generateMetadata({ searchParams }: PageProps) {
  const sp = await searchParams;
  const status = (sp.status as string | undefined) ?? 'PUBLIC';
  const q = (sp.q as string | undefined) || '';
  const tags = parseCommaList(sp.tags);
  const parts = ['Events'];
  if (status) parts.push(`status:${status}`);
  if (tags.length) parts.push(`tags:${tags.join('+')}`);
  if (q) parts.push(`q:${q}`);
  return { title: parts.join(' · ') };
}

export default async function EventsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const status = (sp.status as string | undefined) ?? 'PUBLIC';
  const q = (sp.q as string | undefined) || '';
  const tags = parseCommaList(sp.tags);

  let events: Event[] = [];
  try {
    // Fetch by status primarily; additional filters applied in-process
    events = await api.findEventsByStatus(status);
  } catch (e) {
    return (
      <main>
        <h1 className="text-2xl font-semibold mb-4">Events</h1>
        <div className="rounded-md border border-border bg-background p-4 text-[color:var(--color-fg)]">
          Sorry, we could not load events right now.
        </div>
      </main>
    );
  }

  // Apply tags filter (AND across provided tags)
  if (tags.length) {
    const tagSet = new Set(tags.map((t) => t.toLowerCase()));
    events = events.filter((e) => (e.tags ?? []).some((t) => tagSet.has(t.name.toLowerCase())));
  }
  // Apply text search
  if (q) {
    events = events.filter((e) => includesText(e, q));
  }

  // Utilities for building links/query strings
  const makeQuery = (overrides: Partial<{ q: string; status: string; tags: string }>) => {
    const params = new URLSearchParams();
    const nextQ = overrides.q ?? q;
    const nextStatus = overrides.status ?? status;
    const nextTags = overrides.tags ?? (tags.length ? tags.join(',') : '');
    if (nextQ) params.set('q', nextQ);
    if (nextStatus) params.set('status', nextStatus);
    if (nextTags) params.set('tags', nextTags);
    const s = params.toString();
    return s ? `?${s}` : '';
  };

  const statusOptions: Array<{ label: string; value: string }> = [
    { label: 'PUBLIC', value: 'PUBLIC' },
    { label: 'DRAFT', value: 'DRAFT' },
    { label: 'DISABLED', value: 'DISABLED' },
  ];

  return (
    <main className="grid gap-6">
      {/* Fancy hero to match homepage styling */}
      <section className="relative overflow-hidden rounded-xl border border-border">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_20%_10%,rgba(99,102,241,0.25),transparent_60%),radial-gradient(50%_50%_at_80%_0%,rgba(167,139,250,0.25),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative grid gap-3 p-6 sm:p-10 lg:p-14">
          <h1 className="m-0 text-3xl font-semibold tracking-tight sm:text-4xl">Browse events</h1>
          <p className="m-0 text-foreground/80">Discover meetups, workshops, and community gatherings. Filter by status, tags, or search by name/location.</p>
        </div>
      </section>

      {/* Filter controls submitted via GET to preserve URL-driven state */}
      <form method="GET" className="mb-4 grid gap-2 sm:flex sm:flex-wrap sm:items-end sm:gap-2" aria-labelledby="filters-heading">
        <h2 id="filters-heading" className="sr-only">Filters</h2>
        <div className="grid flex-1 min-w-[240px] gap-1">
          <label htmlFor="q" className="text-sm">Search</label>
          <Input
            id="q"
            type="text"
            name="q"
            placeholder="Search by name or location"
            defaultValue={q}
            className="min-w-[240px] flex-1"
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor="status" className="text-sm">Status</label>
          <Select id="status" name="status" defaultValue={status}>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
        <div className="grid min-w-[220px] gap-1">
          <label htmlFor="tags" className="text-sm">Tags</label>
          <Input
            id="tags"
            type="text"
            name="tags"
            placeholder="e.g. Java, Web"
            defaultValue={tags.join(',')}
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit">Apply</Button>
          <Link href="/events" className="rounded-md border border-border px-3 py-2 text-sm">Reset</Link>
        </div>
      </form>

      {/* Quick status toggles */}
      <div className="-mt-2 mb-3 flex gap-3">
        {statusOptions.map((o) => (
          <Link key={o.value} href={makeQuery({ status: o.value })} className={`text-sm ${o.value === status ? 'text-primary' : 'text-foreground/70'}`}>
            {o.label}
          </Link>
        ))}
      </div>

      {events.length === 0 ? (
        <p className="text-foreground/80">No events found.</p>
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
                <h2 className="mb-1 text-lg font-medium">
                  <Link href={`/events/${e.id}`} className="hover:underline focus:outline-none focus-visible:ring-2 ring-primary rounded">
                    {e.name}
                  </Link>
                </h2>
                <p className="m-0 text-sm text-foreground/70">{e.location ?? 'TBA'}</p>
                {(e.startDate || e.endDate) && (
                  <p className="mt-1 text-xs text-foreground/60">{displayDateRange(e.startDate, e.endDate)}</p>
                )}
                {(e.tags && e.tags.length > 0) || e.format || e.status ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {e.format && <Badge variant="outline">{e.format.replace('_', ' ')}</Badge>}
                    {e.status && <Badge variant="primary">{e.status}</Badge>}
                    {(e.tags || []).slice(0, 3).map((t) => (
                      <Link key={t.id} href={makeQuery({ tags: Array.from(new Set([...tags, t.name])).join(',') })} className="no-underline">
                        <Badge>{t.name}</Badge>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
