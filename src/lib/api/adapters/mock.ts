import type { ApiClient } from '../client';
import type { Event, ID, Subscription, Tag, Category } from '../types';

let eventIdSeq: ID = 1;
let subscriptionIdSeq: ID = 1;

const events: Event[] = [];
const subscriptions: Subscription[] = [];

// --- Dev flags & helpers ----------------------------------------------------
type ErrorDomain = 'events' | 'subscriptions' | undefined;

function getSearchParams(): URLSearchParams | undefined {
  try {
    // Browser only
    if (typeof window !== 'undefined' && typeof window.location !== 'undefined') {
      return new URLSearchParams(window.location.search);
    }
  } catch {}
  return undefined;
}

function getLatencyMs(): number {
  const qs = getSearchParams();
  const fromQs = qs?.get('latency');
  const fromEnv = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_MOCK_LATENCY : undefined;
  const val = fromQs ?? fromEnv ?? '0';
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function getErrorDomain(): ErrorDomain {
  const qs = getSearchParams();
  const fromQs = qs?.get('error') as ErrorDomain;
  const fromEnv = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_MOCK_ERROR : undefined) as ErrorDomain;
  return (fromQs || fromEnv) as ErrorDomain;
}

async function maybeDelay() {
  const ms = getLatencyMs();
  if (ms > 0) await new Promise((r) => setTimeout(r, ms));
}

function maybeThrow(domain: ErrorDomain) {
  const d = getErrorDomain();
  if (d && d === domain) {
    throw new Error(`Mock error: ${domain}`);
  }
}

// --- Persistence (browser only) --------------------------------------------
const STORAGE_KEY = 'mob_mock_store_v1';

function loadFromStorage() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { events?: Event[]; subscriptions?: Subscription[]; eventIdSeq?: number; subscriptionIdSeq?: number };
    if (parsed.events?.length) {
      events.splice(0, events.length, ...parsed.events);
      eventIdSeq = Math.max(1, ...events.map((e) => e.id)) + 1;
    }
    if (parsed.subscriptions?.length) {
      subscriptions.splice(0, subscriptions.length, ...parsed.subscriptions);
      subscriptionIdSeq = Math.max(1, ...subscriptions.map((s) => s.id)) + 1;
    }
    if (parsed.eventIdSeq) eventIdSeq = parsed.eventIdSeq as ID;
    if (parsed.subscriptionIdSeq) subscriptionIdSeq = parsed.subscriptionIdSeq as ID;
  } catch {
    // ignore
  }
}

function saveToStorage() {
  if (typeof window === 'undefined') return;
  try {
    const payload = JSON.stringify({ events, subscriptions, eventIdSeq, subscriptionIdSeq });
    window.localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    // ignore
  }
}

// Try hydrating from storage on module import (browser only)
loadFromStorage();

// --- Seeding ----------------------------------------------------------------
function seeded<T>(arr: T[], seed: T[]) {
  if (arr.length === 0) arr.push(...seed);
}

const baseTags: Tag[] = [
  { id: 1, name: 'Java' },
  { id: 2, name: 'Cloud' },
  { id: 3, name: 'Web' },
  { id: 4, name: 'AI' },
];

const categories: Category[] = [
  { id: 1, name: 'Meetup' },
  { id: 2, name: 'Workshop' },
];

const now = new Date();
const iso = (d: Date) => d.toISOString();

const seedEvents: Event[] = [
  {
    id: eventIdSeq++,
    name: 'Tech Night: Modern Java on the JVM',
    location: 'Openweb HQ',
    capacity: 80,
    startDate: iso(new Date(now.getTime() + 7 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 7 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [baseTags[0], baseTags[2]],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/java/800/400',
    description:
      'Dive into the modern Java ecosystem: records, virtual threads, and performance tuning on the JVM. Learn how teams leverage contemporary tooling to ship faster.\n\nWe will compare frameworks, discuss migration paths, and share real-world tuning techniques you can apply immediately.',
  },
  {
    id: eventIdSeq++,
    name: 'Hands-on Workshop: Building AI Agents',
    location: 'Online',
    capacity: 50,
    startDate: iso(new Date(now.getTime() + 3 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 3 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [baseTags[3], baseTags[2]],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/ai/800/400',
    description:
      'Roll up your sleeves for a practical session on planning, building, and evaluating LLM-powered agents. We will cover prompt strategies, tools, and guardrails.\n\nExpect plenty of live coding, structured patterns, and take-home templates to accelerate your experiments.',
  },
  {
    id: eventIdSeq++,
    name: 'Legacy Migration Roundtable',
    location: 'Openweb HQ',
    capacity: 20,
    startDate: iso(new Date(now.getTime() - 10 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() - 10 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [baseTags[1]],
    status: 'DISABLED',
    format: 'HYBRID',
    photoUrl: 'https://picsum.photos/seed/cloud/800/400',
    description:
      'Leaders share hard-won lessons from moving critical systems forward without downtime. Discover patterns that reduce risk and unlock delivery speed.\n\nWe will map common traps, discuss strangler patterns, and show how to stage migrations with measurable outcomes.',
  },
  {
    id: eventIdSeq++,
    name: 'Frontend Social: UI Patterns',
    location: 'Downtown Huib',
    capacity: 5,
    startDate: iso(new Date(now.getTime() + 1 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 1 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [baseTags[2]],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/web/800/400',
    description:
      'A relaxed evening exploring modern UI patterns: flat, colorful design systems, motion-safe animations, and resilient layouts.\n\nBring your favorite pattern or component and exchange notes with fellow frontend engineers.',
  },
  // --- New tech events (15) -------------------------------------------------
  {
    id: eventIdSeq++,
    name: 'DevOps Summit: CI/CD at Scale',
    location: 'Amsterdam Tech Hub',
    capacity: 120,
    startDate: iso(new Date(now.getTime() + 9 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 9 * 24 * 3600 * 1000 + 4 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'DevOps' }, { id: 2, name: 'CI/CD' }, { id: 3, name: 'Cloud' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/devops/800/400',
    description:
      'Strategies for building reliable pipelines and developer platforms that scale across teams and services. Learn how platform engineering intersects with DevOps to boost flow.\n\nWe will cover DORA metrics, golden paths, and practical techniques for reducing lead time without sacrificing safety.',
  },
  {
    id: eventIdSeq++,
    name: 'Kubernetes 101: From Zero to Cluster',
    location: 'Online',
    capacity: 300,
    startDate: iso(new Date(now.getTime() + 12 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 12 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'Kubernetes' }, { id: 2, name: 'Containers' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/kubernetes/800/400',
    description:
      'Spin up, scale, and understand Kubernetes fundamentals. We demystify Pods, Services, and Deployments through practical demos.\n\nBring basic Docker knowledge; you will leave with a mental model to operate and troubleshoot real workloads.',
  },
  {
    id: eventIdSeq++,
    name: 'Kubernetes Deep Dive: Operators & CRDs',
    location: 'Openweb HQ',
    capacity: 60,
    startDate: iso(new Date(now.getTime() + 20 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 20 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Kubernetes' }, { id: 2, name: 'Operators' }, { id: 3, name: 'CRD' }],
    status: 'PUBLIC',
    format: 'HYBRID',
    photoUrl: 'https://picsum.photos/seed/operators/800/400',
    description:
      'Go beyond basics with custom operators, reconciliation loops, and production CRD design. See how teams codify operations at scale.\n\nWe will examine controller patterns, testing strategies, and failure modes observed in the wild.',
  },
  {
    id: eventIdSeq++,
    name: 'SecOps Playbook: Blue Team in Practice',
    location: 'Rotterdam Security Lab',
    capacity: 90,
    startDate: iso(new Date(now.getTime() + 15 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 15 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'SecOps' }, { id: 2, name: 'Detection' }, { id: 3, name: 'Response' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/secops/800/400',
    description:
      'Real-world defense: detections, playbooks, and response workflows. Learn how to reduce mean-time-to-detect and contain.\n\nWe will map common attacker paths and show how to harden CI/CD and runtime environments without blocking delivery.',
  },
  {
    id: eventIdSeq++,
    name: 'Zero Trust for Engineers',
    location: 'Online',
    capacity: 250,
    startDate: iso(new Date(now.getTime() + 18 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 18 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'SecOps' }, { id: 2, name: 'Identity' }, { id: 3, name: 'Zero Trust' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/zerotrust/800/400',
    description:
      'Understand Zero Trust beyond buzzwords: identity-aware networking, short-lived credentials, and continuous verification.\n\nWe will translate principles into concrete architecture choices and rollout plans for existing systems.',
  },
  {
    id: eventIdSeq++,
    name: 'Java Performance Clinic',
    location: 'Utrecht Dev Center',
    capacity: 70,
    startDate: iso(new Date(now.getTime() + 25 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 25 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Java' }, { id: 2, name: 'Profiling' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/javaperf/800/400',
    description:
      'Hands-on profiling and tuning of JVM apps: flame graphs, async-profiler, and practical GC heuristics.\n\nWe will analyze real cases and produce an actionable checklist for your services.',
  },
  {
    id: eventIdSeq++,
    name: 'Spring Boot in Production: Patterns that Work',
    location: 'Online',
    capacity: 400,
    startDate: iso(new Date(now.getTime() + 28 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 28 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'Java' }, { id: 2, name: 'Spring' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/spring/800/400',
    description:
      'Opinionated patterns for observability, configuration, and resilience in Spring apps.\n\nExpect guidance on versioning, testing, and performance without overcomplication.',
  },
  {
    id: eventIdSeq++,
    name: 'Frontend Architecture: Islands, Streams, and RSC',
    location: 'Openweb HQ',
    capacity: 110,
    startDate: iso(new Date(now.getTime() + 11 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 11 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Frontend' }, { id: 2, name: 'Architecture' }],
    status: 'PUBLIC',
    format: 'HYBRID',
    photoUrl: 'https://picsum.photos/seed/frontend/800/400',
    description:
      'Choosing the right rendering patterns for large apps: islands architecture, streaming, and React Server Components.\n\nWe will compare trade-offs and migration strategies for existing codebases.',
  },
  {
    id: eventIdSeq++,
    name: 'React 19 Patterns & Pitfalls',
    location: 'Eindhoven JS Guild',
    capacity: 150,
    startDate: iso(new Date(now.getTime() + 32 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 32 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'React' }, { id: 2, name: 'Hooks' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/react19/800/400',
    description:
      'From transitions to suspense routing, learn the patterns that make React 19 apps feel instant.\n\nWe will identify footguns and show guardrails that keep teams productive.',
  },
  {
    id: eventIdSeq++,
    name: 'Next.js 16 App Router Masterclass',
    location: 'Online',
    capacity: 500,
    startDate: iso(new Date(now.getTime() + 35 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 35 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'Next.js' }, { id: 2, name: 'RSC' }, { id: 3, name: 'App Router' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/nextjs/800/400',
    description:
      'Unlock the App Router: server components, actions, streaming, and caching in practice.\n\nWe will wire data flows with minimal client code and show how to avoid common mistakes.',
  },
  {
    id: eventIdSeq++,
    name: 'Next.js Performance: Fast by Default',
    location: 'The Hague Web Lab',
    capacity: 130,
    startDate: iso(new Date(now.getTime() + 42 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 42 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Next.js' }, { id: 2, name: 'Performance' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/nextperf/800/400',
    description:
      'Techniques to optimize TTFB, LCP, and interactivity with RSC, edge caching, and selective hydration.\n\nWe will measure, budget, and automate performance gates in CI.',
  },
  {
    id: eventIdSeq++,
    name: 'Angular Signals Workshop',
    location: 'Online',
    capacity: 280,
    startDate: iso(new Date(now.getTime() + 22 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 22 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'Angular' }, { id: 2, name: 'Signals' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/angular/800/400',
    description:
      'Get hands-on with Angular Signals and learn how to model state predictably.\n\nWe will refactor components to signals and analyze performance implications.',
  },
  {
    id: eventIdSeq++,
    name: 'Angular for Enterprise Teams',
    location: 'Utrecht Conference Center',
    capacity: 200,
    startDate: iso(new Date(now.getTime() + 55 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 55 * 24 * 3600 * 1000 + 4 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Angular' }, { id: 2, name: 'Architecture' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/angular-enterprise/800/400',
    description:
      'Monorepos, module boundaries, and governance for large Angular codebases.\n\nWe will share patterns for maintainability and scaling developer experience.',
  },
  {
    id: eventIdSeq++,
    name: 'React Server Components in Production',
    location: 'Online',
    capacity: 350,
    startDate: iso(new Date(now.getTime() + 47 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 47 * 24 * 3600 * 1000 + 2 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'React' }, { id: 2, name: 'RSC' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/rsc/800/400',
    description:
      'What changes when most UI runs on the server? We will cover data fetching, caching, and composition strategies.\n\nExpect migration tips and patterns that preserve interactivity where it matters.',
  },
  {
    id: eventIdSeq++,
    name: 'Platform Engineering for DevOps Teams',
    location: 'Openweb HQ',
    capacity: 160,
    startDate: iso(new Date(now.getTime() + 60 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 60 * 24 * 3600 * 1000 + 4 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'DevOps' }, { id: 2, name: 'Platform' }],
    status: 'PUBLIC',
    format: 'HYBRID',
    photoUrl: 'https://picsum.photos/seed/platform/800/400',
    description:
      'Design self-service platforms that speed up delivery without sacrificing guardrails.\n\nWe will explore backstage-like portals, templates, and golden paths that developers love.',
  },
  {
    id: eventIdSeq++,
    name: 'React + Next.js: Full‑Stack DX',
    location: 'Online',
    capacity: 450,
    startDate: iso(new Date(now.getTime() + 65 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 65 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'React' }, { id: 2, name: 'Next.js' }, { id: 3, name: 'DX' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/react-next/800/400',
    description:
      'Streamline full‑stack development with React 19 and Next.js 16: server actions, forms, and data flows.\n\nWe will build a small feature end‑to‑end and highlight testing strategies.',
  },
  {
    id: eventIdSeq++,
    name: 'Kubernetes Security: From Image to Runtime',
    location: 'Security Meet Space',
    capacity: 140,
    startDate: iso(new Date(now.getTime() + 72 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 72 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Kubernetes' }, { id: 2, name: 'SecOps' }, { id: 3, name: 'Supply Chain' }],
    status: 'PUBLIC',
    format: 'IN_PERSON',
    photoUrl: 'https://picsum.photos/seed/k8s-security/800/400',
    description:
      'Secure supply chains and clusters: SBOMs, admission controls, and runtime policies.\n\nWe will connect image scanning to workload protection with actionable steps.',
  },
  {
    id: eventIdSeq++,
    name: 'Java + Kubernetes: Cloud‑Native Services',
    location: 'Online',
    capacity: 320,
    startDate: iso(new Date(now.getTime() + 78 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 78 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[1],
    tags: [{ id: 1, name: 'Java' }, { id: 2, name: 'Kubernetes' }],
    status: 'PUBLIC',
    format: 'ONLINE',
    photoUrl: 'https://picsum.photos/seed/java-k8s/800/400',
    description:
      'Build lean, observable Java services that thrive on Kubernetes.\n\nWe will look at resource sizing, startup optimizations, and graceful shutdowns.',
  },
  {
    id: eventIdSeq++,
    name: 'Frontend Testing Strategies (React & Angular)',
    location: 'Openweb HQ',
    capacity: 180,
    startDate: iso(new Date(now.getTime() + 85 * 24 * 3600 * 1000)),
    endDate: iso(new Date(now.getTime() + 85 * 24 * 3600 * 1000 + 3 * 3600 * 1000)),
    category: categories[0],
    tags: [{ id: 1, name: 'Frontend' }, { id: 2, name: 'React' }, { id: 3, name: 'Angular' }],
    status: 'PUBLIC',
    format: 'HYBRID',
    photoUrl: 'https://picsum.photos/seed/frontend-tests/800/400',
    description:
      'Component, integration, and E2E testing strategies that scale with your team and codebase.\n\nWe will compare tools, trade-offs, and show a pragmatic testing pyramid.',
  },
];

seeded(events, seedEvents);

function notFound(entity: string, id: ID): never {
  throw new Error(`${entity} ${id} not found`);
}

export const mockApi: ApiClient = {
  async createEvent(e) {
    await maybeDelay();
    maybeThrow('events');
    const created: Event = { id: eventIdSeq++, ...e } as Event;
    events.push(created);
    saveToStorage();
    return created;
  },

  async updateEvent(e) {
    await maybeDelay();
    maybeThrow('events');
    const idx = events.findIndex((x) => x.id === e.id);
    if (idx === -1) notFound('Event', e.id);
    events[idx] = { ...events[idx], ...e };
    saveToStorage();
    return events[idx];
  },

  async getEventById(id) {
    await maybeDelay();
    maybeThrow('events');
    const found = events.find((x) => x.id === id);
    if (!found) notFound('Event', id);
    return found;
  },

  async deleteEvent(id) {
    await maybeDelay();
    maybeThrow('events');
    const idx = events.findIndex((x) => x.id === id);
    if (idx === -1) notFound('Event', id);
    events.splice(idx, 1);
    saveToStorage();
  },

  async findEventsByStatus(status) {
    await maybeDelay();
    maybeThrow('events');
    if (!status) return [...events];
    // OpenAPI findByStatus uses arbitrary strings; in our FE we use EventStatus
    return events.filter((e) => (e.status ?? '').toLowerCase() === status.toLowerCase());
  },

  async findEventsByTags(tags) {
    await maybeDelay();
    maybeThrow('events');
    if (!tags || tags.length === 0) return [...events];
    const tagSet = new Set(tags.map((t) => t.toLowerCase()));
    return events.filter((e) => (e.tags ?? []).some((t) => tagSet.has(t.name.toLowerCase())));
  },

  async uploadEventImage(eventId, file) {
    await maybeDelay();
    maybeThrow('events');
    // No real upload in mock; return a predictable URL
    const url = typeof window === 'undefined'
      ? `https://example.test/mock-images/event-${eventId}.png`
      : URL.createObjectURL(file);
    // best-effort attach to event if exists
    const ev = events.find((x) => x.id === eventId);
    if (ev) ev.photoUrl = url;
    saveToStorage();
    return { url };
  },

  async createSubscription(s) {
    await maybeDelay();
    maybeThrow('subscriptions');

    // Capacity enforcement and idempotent RSVP (eventId + email)
    const ev = events.find((x) => x.id === s.eventId);
    if (!ev) notFound('Event', s.eventId);

    const capacity = ev?.capacity ?? Infinity;
    const existingForEvent = subscriptions.filter((x) => x.eventId === s.eventId);
    const currentTotal = existingForEvent.reduce((sum, x) => sum + (x.quantity || 0), 0);

    const existingSameUser = existingForEvent.find((x) => x.email.toLowerCase() === s.email.toLowerCase());
    if (existingSameUser) {
      // Update quantity (sum) for idempotency-like behavior
      const newQty = (existingSameUser.quantity || 0) + (s.quantity || 0);
      const newTotal = currentTotal - (existingSameUser.quantity || 0) + newQty;
      if (newTotal > capacity) {
        const err = new Error('CAPACITY_EXCEEDED');
        // @ts-expect-error augment for clarity
        err.code = 'CAPACITY_EXCEEDED';
        throw err;
      }
      existingSameUser.quantity = newQty;
      saveToStorage();
      return { ...existingSameUser };
    }

    if (currentTotal + (s.quantity || 0) > capacity) {
      const err = new Error('CAPACITY_EXCEEDED');
      // @ts-expect-error augment for clarity
      err.code = 'CAPACITY_EXCEEDED';
      throw err;
    }

    const created: Subscription = { id: subscriptionIdSeq++, ...s } as Subscription;
    subscriptions.push(created);
    saveToStorage();
    return created;
  },

  async getSubscriptionById(id) {
    await maybeDelay();
    maybeThrow('subscriptions');
    const found = subscriptions.find((x) => x.id === id);
    if (!found) notFound('Subscription', id);
    return found;
  },

  async deleteSubscription(id) {
    await maybeDelay();
    maybeThrow('subscriptions');
    const idx = subscriptions.findIndex((x) => x.id === id);
    if (idx === -1) notFound('Subscription', id);
    subscriptions.splice(idx, 1);
    saveToStorage();
  },

  async findSubscriptionsByEventId(eventId) {
    await maybeDelay();
    maybeThrow('subscriptions');
    return subscriptions.filter((s) => s.eventId === eventId);
  },
};

export const __mockStore = { events, subscriptions };
